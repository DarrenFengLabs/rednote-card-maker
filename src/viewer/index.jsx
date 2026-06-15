import { createRoot } from 'react-dom/client';
import Viewer from './Viewer.jsx';
import './viewer.css';

const root = createRoot(document.getElementById('root'));
root.render(<Viewer />);
