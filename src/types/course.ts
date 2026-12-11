export interface Course {
    id: number;
    title: string;
    description: string;
    price: number;
    category: string;
    image: string;
    instructor: string;
    rating: number;
    lessons: number;
    duration: string;
}

export interface CourseVideo {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  video_type: "upload" | "youtube" | "vimeo";
  video_url: string;
  duration: string | null;
  lesson_order: number;
  thumbnail_url: string | null;
  is_free_preview: boolean;
}