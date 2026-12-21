import { Link } from 'react-router-dom';

interface CheckoutStepsProps {
    currentStep: 1 | 2 | 3;
}

export default function CheckoutSteps({ currentStep }: CheckoutStepsProps) {
    return (
        <nav className="checkout-steps" aria-label="Tiến trình đặt hàng">
            {currentStep > 1 ? (
                <Link to="/gio-hang" className="step-item step-done">
                    GIỎ HÀNG
                </Link>
            ) : (
                <span className="step-item step-active">GIỎ HÀNG</span>
            )}

            <span className="step-arrow">&rsaquo;</span>

            <span className={`step-item ${currentStep === 2 ? 'step-active' : currentStep > 2 ? 'step-done' : ''}`}>
                CHI TIẾT THANH TOÁN
            </span>

            <span className="step-arrow">&rsaquo;</span>

            <span className={`step-item ${currentStep === 3 ? 'step-active' : ''}`}>
                ĐƠN HÀNG HOÀN TẤT
            </span>
        </nav>
    );
}