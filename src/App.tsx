import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './Store';
import './App.css';
<<<<<<< HEAD
=======
import Header from './components/Header';
>>>>>>> origin/main
import AppRouter from './router';

function App() {
    return (
        <Provider store={store}>
            <BrowserRouter>
<<<<<<< HEAD
=======
                <Header />
>>>>>>> origin/main
                <AppRouter />
            </BrowserRouter>
        </Provider>
    );
}

export default App;