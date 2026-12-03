// Uncomment this line to use CSS modules
// import styles from './app.module.css';
import { BaseLayout } from '@org/shared-ui';

export function App() {
  return (
    <section>
      <BaseLayout />
      <div className="content">
        <h1>This is the content of the Backoffice app</h1>
      </div>
    </section>
  );
} 

export default App;
