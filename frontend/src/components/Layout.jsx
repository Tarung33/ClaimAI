import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './Layout.css';

const Layout = () => {
    return (
        <div className="layout">
            <Navbar />
            <main className="main-content">
                <Outlet />
            </main>
            <footer className="footer">
                <p className="footer-disclaimer">
                    ⚠️ <strong>Disclaimer:</strong> ClaimAI provides AI-assisted guidance only.
                    This is not financial or legal advice. Always verify with your insurance provider.
                </p>
                <p className="footer-copyright">© 2024 ClaimAI. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Layout;
