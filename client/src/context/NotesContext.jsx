import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { noteService } from '../api/services.js';
import { useAuth } from './AuthContext.jsx';

const NotesStateContext = createContext(null);
const NotesActionsContext = createContext(null);

const initial = {
  notes: [],
  pagination: { page: 1, limit: 20, total: 0, pages: 1 },
  loading: false,
  refreshing: false,
  initialLoaded: false,
  error: null,
  filters: { search: '', color: 'all', tag: '', isPinned: 'all', sort: 'updatedAt', folder: '' },
  tags: [],
  colors: [],
  selected: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return {
        ...state,
        loading: !state.initialLoaded,
        refreshing: state.initialLoaded,
      };
    case 'LOAD_SUCCESS':
      return {
        ...state,
        loading: false,
        refreshing: false,
        initialLoaded: true,
        error: null,
        notes: action.payload.items,
        pagination: action.payload.pagination,
      };
    case 'LOAD_ERROR':
      return {
        ...state,
        loading: false,
        refreshing: false,
        initialLoaded: true,
        error: action.payload,
      };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_PAGE':
      return { ...state, pagination: { ...state.pagination, page: action.payload } };
    case 'SET_META':
      return { ...state, tags: action.payload.tags, colors: action.payload.colors };
    case 'UPSERT_NOTE': {
      const idx = state.notes.findIndex((n) => n._id === action.payload._id);
      const notes = idx === -1
        ? [action.payload, ...state.notes]
        : state.notes.map((n) => (n._id === action.payload._id ? action.payload : n));
      return { ...state, notes };
    }
    case 'REMOVE_NOTE': {
      const wasLastOnPage = state.notes.length === 1 && state.pagination.page > 1;
      const newPagination = wasLastOnPage
        ? { ...state.pagination, page: state.pagination.page - 1, total: Math.max(0, state.pagination.total - 1) }
        : { ...state.pagination, total: Math.max(0, state.pagination.total - 1) };
      return {
        ...state,
        notes: state.notes.filter((n) => n._id !== action.payload),
        pagination: newPagination,
      };
    }
    case 'RESET':
      return { ...initial };
    case 'SET_SELECTED':
      return { ...state, selected: action.payload };
    case 'CLEAR_SELECTED':
      return { ...state, selected: [] };
    default:
      return state;
  }
}

export const NotesProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initial);
  const { user } = useAuth();
  const userId = user?._id;

  const fetchMeta = useCallback(async () => {
    if (!userId) return;
    try {
      const [t, c] = await Promise.all([noteService.tags(), noteService.colors()]);
      dispatch({
        type: 'SET_META',
        payload: { tags: t.data.tags, colors: c.data.colors },
      });
    } catch {
    }
  }, [userId]);

  useEffect(() => {
    dispatch({ type: 'RESET' });
    if (userId) fetchMeta();
  }, [userId, fetchMeta]);

  const { page, limit } = state.pagination;
  const { search, color, tag, isPinned, sort, folder } = state.filters;

  const fetchNotes = useCallback(async () => {
    if (!userId) return;
    dispatch({ type: 'LOAD_START' });
    try {
      const params = { page, limit, sort };
      if (search) params.search = search;
      if (color !== 'all') params.color = color;
      if (tag) params.tag = tag;
      if (isPinned !== 'all') params.isPinned = isPinned;
      if (folder) params.folder = folder;

      const { data } = await noteService.list(params);
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
    } catch (err) {
      dispatch({
        type: 'LOAD_ERROR',
        payload: err.response?.data?.message || 'Failed to load notes',
      });
    }
  }, [userId, page, limit, search, color, tag, isPinned, sort, folder]);

  useEffect(() => {
    if (!userId) return undefined;
    const t = setTimeout(() => { fetchNotes(); }, 250);
    return () => clearTimeout(t);
  }, [userId, page, limit, color, tag, isPinned, sort, search, folder]);

  const setFilter = useCallback((patch) => {
    dispatch({ type: 'SET_FILTERS', payload: patch });
    dispatch({ type: 'SET_PAGE', payload: 1 });
  }, []);

  const setPage = useCallback((page) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  }, []);

  const createNote = useCallback(async (payload) => {
    const { data } = await noteService.create(payload);
    dispatch({ type: 'UPSERT_NOTE', payload: data.note });
    return data.note;
  }, []);

  const updateNote = useCallback(async (id, payload, expectedUpdatedAt) => {
    const headers = expectedUpdatedAt ? { 'If-Match': expectedUpdatedAt } : undefined;
    const { data } = await noteService.update(id, payload, headers);
    dispatch({ type: 'UPSERT_NOTE', payload: data.note });
    return data.note;
  }, []);

  const togglePin = useCallback(async (id, isPinned) => {
    const { data } = await noteService.pin(id, isPinned);
    dispatch({ type: 'UPSERT_NOTE', payload: data.note });
    return data.note;
  }, []);

  const removeNote = useCallback(async (id) => {
    await noteService.remove(id);
    dispatch({ type: 'REMOVE_NOTE', payload: id });
  }, []);

  const setSelected = useCallback((ids) => {
    dispatch({ type: 'SET_SELECTED', payload: ids });
  }, []);

  const clearSelected = useCallback(() => {
    dispatch({ type: 'CLEAR_SELECTED' });
  }, []);

  const bulkDelete = useCallback(async () => {
    const ids = state.selected;
    if (!ids.length) return;
    await Promise.all(ids.map((id) => noteService.remove(id).catch(() => null)));
    ids.forEach((id) => dispatch({ type: 'REMOVE_NOTE', payload: id }));
    dispatch({ type: 'CLEAR_SELECTED' });
  }, [state.selected]);

  const bulkPin = useCallback(async (pinned) => {
    const ids = state.selected;
    if (!ids.length) return;
    await Promise.all(
      ids.map((id) => noteService.pin(id, pinned).catch(() => null))
    );
    dispatch({ type: 'CLEAR_SELECTED' });
    fetchNotes();
  }, [state.selected, fetchNotes]);

  const actions = useMemo(
    () => ({
      setFilter,
      setPage,
      refresh: fetchNotes,
      createNote,
      updateNote,
      togglePin,
      removeNote,
      setSelected,
      clearSelected,
      bulkDelete,
      bulkPin,
    }),
    [setFilter, setPage, fetchNotes, createNote, updateNote, togglePin, removeNote, setSelected, clearSelected, bulkDelete, bulkPin]
  );

  return (
    <NotesActionsContext.Provider value={actions}>
      <NotesStateContext.Provider value={state}>{children}</NotesStateContext.Provider>
    </NotesActionsContext.Provider>
  );
};

export const useNotesState = () => {
  const ctx = useContext(NotesStateContext);
  if (!ctx) throw new Error('useNotesState must be used inside <NotesProvider>');
  return ctx;
};

export const useNotesActions = () => {
  const ctx = useContext(NotesActionsContext);
  if (!ctx) throw new Error('useNotesActions must be used inside <NotesProvider>');
  return ctx;
};

export const useNotes = () => {
  const state = useNotesState();
  const actions = useNotesActions();
  return { ...state, ...actions };
};