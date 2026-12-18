import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './Store';
import './App.css';
import Header from './components/Header';
import AppRouter from './router';

function App() {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Header />
                <AppRouter />
            </BrowserRouter>
        </Provider>
    );
}

export default App;