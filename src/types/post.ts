/** Matches FastAPI `PostRead` */
export type PostRead = {
  id: number;
  slug: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
};
