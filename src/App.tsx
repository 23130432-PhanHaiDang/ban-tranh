
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './Store';
import './css/App.css';

import Header from './components/Header';
import Footer from './components/Footer';
import AppRouter from './router';

function App() {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Header />
                <AppRouter />
                <Footer />
            </BrowserRouter>
        </Provider>
    );
}

export default App;
