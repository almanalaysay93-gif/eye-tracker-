import '../shared/ui/ui.css';
import './styles/app.css';
import './styles/paper.css';
import { AppProviders } from './AppProviders';
import { AppRouter } from './router';

export function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}

export default App;
