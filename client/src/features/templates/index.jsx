import TemplatePicker from './TemplatePicker.jsx';
import { templateService } from '../../api/services.js';

export { TemplatePicker, templateService };

export default function FeatureRoot() {
  return { TemplatePicker };
}