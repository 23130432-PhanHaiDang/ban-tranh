import { useEffect, useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import type { RootState } from '../Store';
import { api } from '../api/client';
import { useAxios } from '../hooks/useAxios';
import type { NewReview, Review } from '../types/review';

interface PaintingReviewsProps {
    paintingId: number;
    paintingTitle: string;
}

export default function PaintingReviews({ paintingId, paintingTitle }: PaintingReviewsProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const user = useSelector((state: RootState) => state.auth.user);

    const { data, loading, error, refetch } = useAxios<Review[]>(`/reviews?paintingId=${paintingId}`);

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [userName, setUserName] = useState(user?.name ?? '');
    const [userEmail, setUserEmail] = useState(user?.email ?? '');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Trạng thái sửa bình luận
    const [editingId, setEditingId] = useState<Review['id'] | null>(null);
    const [editRating, setEditRating] = useState(0);
    const [editComment, setEditComment] = useState('');
    const [editError, setEditError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    // Đồng bộ tên/email nếu user vừa đăng nhập hoặc đổi tranh khác
    useEffect(() => {
        setRating(0);
        setHoverRating(0);
        setComment('');
        setSubmitError(null);
        setEditingId(null);
    }, [paintingId]);

    useEffect(() => {
        if (user) {
            setUserName(user.name);
            setUserEmail(user.email);
        }
    }, [user]);

    const reviews = [...(data ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const avgRating =
        reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
            : null;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!user) return;

        if (rating < 1 || rating > 5) {
            setSubmitError('Vui lòng chọn số sao đánh giá (từ 1 đến 5 sao).');
            return;
        }
        if (!comment.trim() || !userName.trim() || !userEmail.trim()) {
            setSubmitError('Vui lòng điền đầy đủ nhận xét, tên và email.');
            return;
        }

        const newReview: NewReview = {
            paintingId,
            userId: user.id,
            userName: userName.trim(),
            userEmail: userEmail.trim(),
            rating,
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
        };

        setSubmitting(true);
        setSubmitError(null);
        try {
            await api.post<Review>('/reviews', newReview);
            setRating(0);
            setComment('');
            refetch();
        } catch {
            setSubmitError('Không thể gửi đánh giá. Vui lòng thử lại sau.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteReview = async (reviewId: string | number) => {
        try {
            await api.delete(`/reviews/${reviewId}`);
            refetch();
        } catch {
            alert('Không thể xóa đánh giá này.');
        }
    };

    const startEdit = (review: Review) => {
        setEditingId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment);
        setEditError(null);
    };

    const handleUpdateReview = async (e: FormEvent) => {
        e.preventDefault();
        if (editingId === null) return;

        if (!editComment.trim()) {
            setEditError('Vui lòng nhập nội dung nhận xét.');
            return;
        }

        setSaving(true);
        setEditError(null);
        try {
            await api.patch(`/reviews/${editingId}`, {
                rating: editRating,
                comment: editComment.trim(),
                updatedAt: new Date().toISOString(),
            });
            setEditingId(null);
            refetch();
        } catch {
            setEditError('Không thể cập nhật đánh giá. Vui lòng thử lại sau.');
        } finally {
            setSaving(false);
        }
    };

    const displayRating = hoverRating || rating;

    return (
        <section className="reviews-section">
            <div className="reviews-header">
                <h2 className="section-title" style={{ marginBottom: 0 }}>
                    Đánh giá ({reviews.length})
                </h2>
                {avgRating && (
                    <span className="reviews-avg">
                        <span className="star-filled">★</span> {avgRating}/5
                    </span>
                )}
            </div>

            {/* Danh sách đánh giá */}
            {loading ? (
                <p className="reviews-muted">Đang tải đánh giá...</p>
            ) : error ? (
                <p className="reviews-muted">{error}</p>
            ) : reviews.length === 0 ? (
                <p className="reviews-muted">Chưa có đánh giá nào.</p>
            ) : (
                <div className="review-list">
                    {reviews.map((rev) => (
                        <div key={rev.id} className="review-item">
                            <div className="review-item-top">
                                <div>
                                    <strong>{rev.userName}</strong>
                                    <span className="review-stars" aria-label={`${rev.rating} sao`}>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <span
                                                key={star}
                                                className={star <= rev.rating ? 'star-filled' : 'star-empty'}
                                            >
                                                ★
                                            </span>
                                        ))}
                                    </span>
                                </div>
                                <div className="review-meta-right">
                                    <span className="review-date">
                                        {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                                        {rev.updatedAt && ' (đã chỉnh sửa)'}
                                    </span>
                                    {user && user.id === rev.userId && editingId !== rev.id && (
                                        <button
                                            type="button"
                                            className="review-delete-btn"
                                            style={{ color: '#2563eb' }}
                                            onClick={() => startEdit(rev)}
                                            aria-label="Sửa đánh giá"
                                            title="Sửa"
                                        >
                                            <i className="bi bi-pencil-square" style={{ fontSize: 16 }}></i>
                                        </button>
                                    )}
                                    {user && user.id === rev.userId && (
                                        <button
                                            type="button"
                                            className="review-delete-btn"
                                            onClick={() => handleDeleteReview(rev.id)}
                                            aria-label="Xóa đánh giá"
                                            title="Xóa"
                                        >
                                            <i className="bi bi-trash" style={{ fontSize: 16 }}></i>
                                        </button>
                                    )}
                                </div>
                            </div>
                            {editingId === rev.id ? (
                                <form onSubmit={handleUpdateReview} style={{ marginTop: 8 }}>
                                    <div className="star-picker">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                className={`star-btn ${star <= editRating ? 'active' : ''}`}
                                                onClick={() => setEditRating(star)}
                                                aria-label={`Chọn ${star} sao`}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>
                                    <div className="form-group">
                                        <textarea
                                            rows={3}
                                            value={editComment}
                                            onChange={(e) => setEditComment(e.target.value)}
                                            aria-label="Nội dung nhận xét"
                                            autoFocus
                                        />
                                    </div>
                                    {editError && (
                                        <p style={{ color: '#dc2626', fontSize: 14, marginBottom: 8 }}>{editError}</p>
                                    )}
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button type="submit" className="btn-primary" disabled={saving}>
                                            {saving ? 'Đang lưu...' : 'Lưu'}
                                        </button>
                                        <button
                                            type="button"
                                            className="review-delete-btn"
                                            onClick={() => setEditingId(null)}
                                            disabled={saving}
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <p className="review-comment">{rev.comment}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Form viết đánh giá hoặc yêu cầu đăng nhập */}
            <div className="review-form-box">
                <h3 className="review-form-title">
                    {reviews.length === 0
                        ? `Hãy là người đầu tiên nhận xét “${paintingTitle}”`
                        : `Thêm đánh giá cho “${paintingTitle}”`}
                </h3>

                {!user ? (
                    <div className="reviews-login-prompt">
                        <p>Bạn cần đăng nhập tài khoản để đánh giá bức tranh này.</p>
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => navigate('/dang-nhap', { state: { from: location } })}
                        >
                            Đăng nhập để đánh giá
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>
                                Đánh giá của bạn <span className="req">*</span>
                            </label>
                            <div
                                className="star-picker"
                                onMouseLeave={() => setHoverRating(0)}
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`star-btn ${star <= displayRating ? 'active' : ''}`}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onClick={() => setRating(star)}
                                        aria-label={`Chọn ${star} sao`}
                                    >
                                        ★
                                    </button>
                                ))}
                                {rating > 0 && (
                                    <span className="star-label">{rating} / 5 sao</span>
                                )}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>
                                Nhận xét của bạn <span className="req">*</span>
                            </label>
                            <textarea
                                rows={4}
                                placeholder="Chia sẻ cảm nhận của bạn về bức tranh này..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                        </div>

                        <div className="form-row-2">
                            <div className="form-group">
                                <label>
                                    Tên <span className="req">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Email <span className="req">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={userEmail}
                                    onChange={(e) => setUserEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        {submitError && (
                            <p style={{ color: '#dc2626', fontSize: 14, marginBottom: 12 }}>{submitError}</p>
                        )}

                        <button type="submit" className="btn-primary" disabled={submitting}>
                            {submitting ? 'ĐANG GỬI...' : 'GỬI ĐI'}
                        </button>
                    </form>
                )}
            </div>
        </section>
    );
}