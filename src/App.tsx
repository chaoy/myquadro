import { Viewport } from './viewport/Viewport';
import { Toolbar } from './ui/Toolbar';
import { PartsList } from './ui/PartsList';
import { StatusBar } from './ui/StatusBar';

function App() {
  return (
    <div style={styles.container}>
      <Toolbar />
      <div style={styles.viewport}>
        <Viewport />
      </div>
      <PartsList />
      <StatusBar />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100vw',
    height: '100vh',
    position: 'relative',
    overflow: 'hidden',
  },
  viewport: {
    position: 'absolute',
    top: 0,
    left: 160,
    right: 220,
    bottom: 32,
  },
};

export default App;
