export type PlaceKind =
  | "restaurant"
  | "beach"
  | "cafe"
  | "bar"
  | "hotel"
  | "sight"
  | "other";

export type Trip = {
  id: string;
  slug: string;
  title: string;
  start_date: string;
  end_date: string;
  summary: string | null;
  cover_path: string | null;
  created_at: string;
};

export type Day = {
  id: string;
  trip_id: string;
  date: string;
  title: string | null;
  body: string | null;
  created_at: string;
};

export type Photo = {
  id: string;
  day_id: string;
  storage_path: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  blur_data_url: string | null;
  order_index: number;
  created_at: string;
};

export type Place = {
  id: string;
  day_id: string;
  name: string;
  kind: PlaceKind;
  maps_url: string;
  notes: string | null;
  order_index: number;
  created_at: string;
};

type NullableKeys<T> = {
  [K in keyof T]: null extends T[K] ? K : never;
}[keyof T];
type Insertable<T> = Omit<T, "id" | "created_at" | NullableKeys<T>> & {
  [K in NullableKeys<T> & keyof T]?: T[K];
} & {
  id?: string;
  created_at?: string;
};
type Updatable<T> = Partial<Insertable<T>>;

type Table<Row> = {
  Row: Row;
  Insert: Insertable<Row>;
  Update: Updatable<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      trips: Table<Trip>;
      days: Table<Day>;
      photos: Table<Photo>;
      places: Table<Place>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
