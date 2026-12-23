import { z } from 'zod'

const hexColorSchema = z
  .string()
  .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Format warna hex tidak valid (contoh: #2D4F3E)')

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format jam tidak valid (contoh: 18:30)')

export const SectionTypeSchema = z.enum(['hero', 'events', 'gallery', 'rsvp'])

export const ThemeConfigSchema = z.object({
  primary_color: hexColorSchema.default('#2D4F3E'),
  background_color: hexColorSchema.default('#FAF9F6'),
  text_color: hexColorSchema.default('#1F2937'),
  font_family: z.string().trim().min(1).max(50).default('Inter'),
})

export const HeroContentSchema = z.object({
  eyebrow_text: z.string().max(150).default(''),
  main_title: z.string().trim().min(1, 'Judul utama wajib diisi').max(150),
  subtitle: z.string().max(150).default(''),
  event_date: z.iso.date().nullable(),
  cover_asset_id: z.string().nullable(),
  cover_image_url: z.string().nullable(),
})

export const EventItemSchema = z.object({
  label: z.string().trim().min(1, 'Label sesi acara wajib diisi').max(100),
  date: z.iso.date('Format tanggal tidak valid (YYYY-MM-DD)'),
  start_time: timeSchema,
  end_time: timeSchema.or(z.literal('')).default(''),
  timezone: z.string().trim().min(1).max(20).default('WIB'),
  venue_name: z.string().trim().min(1, 'Nama lokasi wajib diisi').max(150),
  address: z.string().trim().max(300).default(''),
  maps_url: z.url('Format URL Google Maps tidak valid').or(z.literal('')).default(''),
})

export const EventsContentSchema = z.object({
  section_title: z
    .string()
    .trim()
    .min(1, 'Judul section wajib diisi')
    .max(100)
    .default('Rangkaian Acara'),
  items: z.array(EventItemSchema).max(10, 'Maksimal 10 sesi acara').default([]),
})

export const GalleryImageSchema = z.object({
  asset_id: z.uuid('ID aset foto tidak valid'),
  url: z.url('URL foto tidak valid'),
  caption: z.string().trim().max(150).default(''),
})

export const GalleryContentSchema = z.object({
  section_title: z
    .string()
    .trim()
    .min(1, 'Judul section wajib diisi')
    .max(100)
    .default('Momen Kami'),
  layout: z.enum(['grid-2', 'grid-3']).default('grid-2'),
  images: z.array(GalleryImageSchema).max(6, 'Maksimal 6 foto pada galeri').default([]),
})

export const RsvpContentSchema = z.object({
  section_title: z
    .string()
    .trim()
    .min(1, 'Judul section wajib diisi')
    .max(100)
    .default('Konfirmasi Kehadiran & Ucapan'),
  description: z.string().trim().max(300).default(''),
  max_guests_per_submission: z
    .number()
    .int('Jumlah tamu harus bilangan bulat')
    .min(1, 'Minimal 1 tamu per kiriman')
    .max(10, 'Maksimal 10 tamu per kiriman')
    .default(2),
  show_guestbook_messages: z.boolean().default(true),
})

export const SectionContentSchemaMap = {
  hero: HeroContentSchema,
  events: EventsContentSchema,
  gallery: GalleryContentSchema,
  rsvp: RsvpContentSchema,
} as const

export type SectionType = z.infer<typeof SectionTypeSchema>
export type ThemeConfig = z.infer<typeof ThemeConfigSchema>
export type HeroContent = z.infer<typeof HeroContentSchema>
export type EventItem = z.infer<typeof EventItemSchema>
export type EventsContent = z.infer<typeof EventsContentSchema>
export type GalleryImage = z.infer<typeof GalleryImageSchema>
export type GalleryContent = z.infer<typeof GalleryContentSchema>
export type RsvpContent = z.infer<typeof RsvpContentSchema>
export type SectionContent = HeroContent | EventsContent | GalleryContent | RsvpContent
