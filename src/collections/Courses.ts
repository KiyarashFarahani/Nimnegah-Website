import type { CollectionConfig, GroupField } from 'payload'

const courseSlider = (name: string, label: string): GroupField => ({
  name,
  type: 'group',
  label,
  admin: {
    description: 'Optional square image slider. Add and reorder images here; leave empty to hide it on the course page.',
  },
  fields: [
    { name: 'title', type: 'text', label: 'Slider title (optional)' },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: {
        isSortable: true,
        description: 'Use 1:1 square images for the best fit. Images appear in the selected order.',
      },
    },
  ],
})

export const Courses: CollectionConfig = {
  slug: 'courses',
  indexes: [{ fields: ['status'] }],
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      return { status: { in: ['published', 'coming_soon'] } }
    },
    create: ({ req: { user } }) => user?.role === 'admin',
    update: ({ req: { user } }) => user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    courseSlider('sliderOne', 'Course image slider 1'),
    courseSlider('sliderTwo', 'Course image slider 2'),
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'originalPrice',
      type: 'number',
      min: 0,
      admin: {
        description: 'If set and higher than price, the original price will be shown with a strikethrough discount display',
      },
    },
    {
      name: 'priceBanner',
      type: 'text',
      admin: {
        description:
          'Optional announcement shown on a green card above the price. Latin digits are converted to Persian automatically. Leave empty to hide the card.',
        placeholder: 'جشنواره بعدی ۸ آبان، قیمت در جشنواره ۲.۵۸۰.۰۰۰ تومان',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Coming Soon', value: 'coming_soon' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'level',
      type: 'select',
      defaultValue: 'beginner',
      options: [
        { label: 'Beginner', value: 'beginner' },
        { label: 'Intermediate', value: 'intermediate' },
        { label: 'Advanced', value: 'advanced' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'duration',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Total duration in minutes',
        position: 'sidebar',
      },
    },
    {
      name: 'courseType',
      type: 'select',
      defaultValue: 'self-hosted',
      options: [
        { label: 'Self-hosted videos', value: 'self-hosted' },
        { label: 'SpotPlayer', value: 'spotplayer' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Where the course videos are hosted',
      },
    },
    {
      name: 'spotplayerCourseIds',
      type: 'array',
      admin: {
        description: 'SpotPlayer course IDs to include in the license (from SpotPlayer panel)',
        condition: (_, siblingData) => siblingData?.courseType === 'spotplayer',
      },
      fields: [
        {
          name: 'courseId',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.title && !data?.slug) {
          data.slug = data.title
            .toLowerCase()
            .replace(/[\s_]+/g, '-')
            .replace(/[/\?#]/g, '')
            .replace(/(^-|-$)/g, '')
        }
        return data
      },
    ],
  },
}
