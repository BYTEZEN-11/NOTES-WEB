'use strict';

const messages = {
  en: { common: { save: 'Save', cancel: 'Cancel', delete: 'Delete', yes: 'Yes', no: 'No' } },
  es: { common: { save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', yes: 'Sí', no: 'No' } },
  fr: { common: { save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', yes: 'Oui', no: 'Non' } },
};

function t(lang, key) {
  const [cat, sub] = String(key).split('.');
  return (messages[lang] && messages[lang][cat] && messages[lang][cat][sub]) || messages.en[cat][sub] || key;
}

function supported() {
  return Object.keys(messages);
}

module.exports = { t, supported };