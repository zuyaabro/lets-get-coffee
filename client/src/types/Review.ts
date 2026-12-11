export interface Review {
  id: number;
  user_id: number;
  cafe_id: number;
  username: string;
  rating: string;
  content: string;
  visited_at: string;
  created_at: string;
  updated_at: string;
  photos: {
    id: number;
    image_url: string;
  }[];
}
