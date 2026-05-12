// 手写的精简类型定义。后续可通过 `npx supabase gen types typescript` 自动生成完整版本替换此文件。

export type Flower = {
  id: string;
  nickname: string;
  message: string | null;
  flower_type: "白菊" | "百合" | "玫瑰" | "星星";
  created_at: string;
};

export type Message = {
  id: string;
  nickname: string;
  content: string | null;
  voice_url: string | null;
  voice_duration: number | null;
  created_at: string;
};

export type Memorabilia = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: "出售" | "求购" | "交换" | "展示";
  images: string[] | null;
  contact: string | null;
  status: "active" | "closed";
  created_at: string;
};

export type Comment = {
  id: string;
  memorabilia_id: string;
  user_id: string;
  content: string | null;
  voice_url: string | null;
  voice_duration: number | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      flowers: {
        Row: Flower;
        Insert: Omit<Flower, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Flower>;
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Message>;
      };
      memorabilia: {
        Row: Memorabilia;
        Insert: Omit<Memorabilia, "id" | "created_at" | "status"> & {
          id?: string;
          created_at?: string;
          status?: "active" | "closed";
        };
        Update: Partial<Memorabilia>;
      };
      comments: {
        Row: Comment;
        Insert: Omit<Comment, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Comment>;
      };
    };
  };
};
