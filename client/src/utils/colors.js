export const NOTE_COLORS = [
  { id: 'default', bg: '#ffffff', dark: '#202124' },
  { id: 'red', bg: '#f28b82', dark: '#5c2b29' },
  { id: 'orange', bg: '#fbbc04', dark: '#614a19' },
  { id: 'yellow', bg: '#fff475', dark: '#716d2c' },
  { id: 'green', bg: '#ccff90', dark: '#33552a' },
  { id: 'teal', bg: '#a7ffeb', dark: '#1a5a4a' },
  { id: 'blue', bg: '#cbf0f8', dark: '#1e4f5a' },
  { id: 'purple', bg: '#d7aefb', dark: '#4a2f6a' },
  { id: 'pink', bg: '#fdcfe8', dark: '#5a2a48' },
  { id: 'brown', bg: '#e6c9a8', dark: '#4a3a25' },
];

const COLOR_MAP = NOTE_COLORS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

export const getColor = (id) => COLOR_MAP[id] || NOTE_COLORS[0];