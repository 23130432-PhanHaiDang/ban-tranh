export interface Review {
    id: string | number;
    paintingId: number;
    userId: number;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt?: string;
}

export interface NewReview {
    paintingId: number;
    userId: number;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    createdAt: string;
}