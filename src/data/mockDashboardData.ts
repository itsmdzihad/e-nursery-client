import { AdminCategory, AdminProduct } from "@/types/dashboard";

export const initialAdminCategories: AdminCategory[] = [
  {
    id: "cat-trees-root",
    name: "Trees",
    slug: "trees",
    description:
      "Specimen, ornamental, fruit, and native nursery trees suited for gardens and landscapes.",
    image:
      "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80",
    parentId: null,
    isActive: true,
    createdAt: "2026-10-12T09:00:00Z",
    updatedAt: "2026-11-18T11:20:00Z",
  },
  {
    id: "cat-ornamental",
    name: "Ornamental Trees",
    slug: "ornamental-trees",
    description:
      "Feature trees selected for seasonal foliage, blossom, and architectural canopy shape.",
    image:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=600&q=80",
    parentId: "cat-trees-root",
    isActive: true,
    createdAt: "2026-10-14T10:15:00Z",
    updatedAt: "2026-11-18T11:20:00Z",
  },
  {
    id: "cat-maple-acer",
    name: "Maple & Acer",
    slug: "maple-acer",
    description:
      "Variegated and Japanese maple varieties celebrated for vivid spring and autumn colour.",
    image:
      "https://images.unsplash.com/photo-1525923838299-2312b60f6d69?auto=format&fit=crop&w=600&q=80",
    parentId: "cat-ornamental",
    isActive: true,
    createdAt: "2026-10-15T14:30:00Z",
    updatedAt: "2026-11-20T08:45:00Z",
  },
  {
    id: "cat-fruit-nut",
    name: "Fruit & Nut Trees",
    slug: "fruit-nut-trees",
    description:
      "Productive orchard trees including apple, almond, and heritage fruiting cultivars.",
    image:
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=600&q=80",
    parentId: "cat-trees-root",
    isActive: true,
    createdAt: "2026-10-16T08:00:00Z",
    updatedAt: "2026-11-12T16:10:00Z",
  },
  {
    id: "cat-citrus",
    name: "Citrus Trees",
    slug: "citrus-trees",
    description:
      "Fragrant indoor-outdoor patio citrus trees with glossy evergreen foliage.",
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=600&q=80",
    parentId: "cat-fruit-nut",
    isActive: true,
    createdAt: "2026-10-18T12:40:00Z",
    updatedAt: "2026-11-14T09:15:00Z",
  },
  {
    id: "cat-shrubs-root",
    name: "Shrubs & Climbers",
    slug: "shrubs-climbers",
    description:
      "Flowering garden shrubs, climbing vines, and textured evergreen borders.",
    image:
      "https://images.unsplash.com/photo-1455659817273-f96807779a8a?auto=format&fit=crop&w=600&q=80",
    parentId: null,
    isActive: true,
    createdAt: "2026-10-19T11:10:00Z",
    updatedAt: "2026-11-15T13:00:00Z",
  },
  {
    id: "cat-hedging-root",
    name: "Hedging Plants",
    slug: "hedging-plants",
    description:
      "Dense privacy screening, native boundary packs, and wildlife-friendly hedging.",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
    parentId: null,
    isActive: true,
    createdAt: "2026-10-20T09:30:00Z",
    updatedAt: "2026-11-19T17:20:00Z",
  },
  {
    id: "cat-accessories-root",
    name: "Garden Accessories",
    slug: "garden-accessories",
    description:
      "Tree stakes, organic compost, rootgrow packs, and seasonal planting care.",
    image:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
    parentId: null,
    isActive: false,
    createdAt: "2026-10-22T15:05:00Z",
    updatedAt: "2026-11-21T10:00:00Z",
  },
];

export const initialAdminProducts: AdminProduct[] = [
  {
    id: "6092cad9-ce9f-4d48-894f-a7180076dd11",
    name: "Acer Drummondii Tree",
    description:
      "A beautiful variegated maple tree with striking green and white foliage. Perfect for gardens, landscapes, and decorative outdoor spaces. Thrives in full sun to partial shade and is suitable for the climate of Bangladesh.",
    images: [
      "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
    ],
    price: 9500,
    categoryId: "cat-maple-acer",
    sizes: [
      {
        id: "d7dfcec1-0046-4b64-b2d0-cf9c347ab83f",
        name: "2-3 ft",
        images: [
          "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 10,
        price: 8000,
      },
      {
        id: "dde07694-25d3-40f7-a42e-1c886c50f161",
        name: "3-4 ft",
        images: [
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 8,
        price: 9200,
      },
      {
        id: "a12f8c39-8c34-4319-b532-08527f54d003",
        name: "4-5 ft",
        images: [
          "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 6,
        price: 10800,
      },
    ],
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-24T12:15:00Z",
  },
  {
    id: "8085d9b0-6326-4dd5-bfcb-fbe649e3d93d",
    name: "Acer Brilliantissimum Tree",
    description:
      "Compact ornamental maple opening with coral-pink spring foliage that matures into soft mottled green for smaller courtyard gardens.",
    images: [
      "https://images.unsplash.com/photo-1525923838299-2312b60f6d69?auto=format&fit=crop&w=900&q=80",
    ],
    price: 11700,
    categoryId: "cat-maple-acer",
    sizes: [
      {
        id: "size-acer-bril-1",
        name: "2-3 ft",
        images: [
          "https://images.unsplash.com/photo-1525923838299-2312b60f6d69?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 0,
        price: 11700,
      },
      {
        id: "size-acer-bril-2",
        name: "3-4 ft",
        images: [
          "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 3,
        price: 13200,
      },
    ],
    createdAt: "2026-11-03T14:20:00Z",
    updatedAt: "2026-11-25T09:00:00Z",
  },
  {
    id: "9353a6e4-7516-4f58-98e9-6766b0dfaa7a",
    name: "Amelanchier 'Prince William'",
    description:
      "Graceful small garden tree producing clouds of star-like spring blossom, edible summer berries, and rich copper-red autumn leaves.",
    images: [
      "https://images.unsplash.com/photo-1558707626-5c4f0dd867cf?auto=format&fit=crop&w=900&q=80",
    ],
    price: 10700,
    categoryId: "cat-ornamental",
    sizes: [
      {
        id: "size-amel-1",
        name: "3-4 ft",
        images: [
          "https://images.unsplash.com/photo-1558707626-5c4f0dd867cf?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 12,
        price: 10700,
      },
      {
        id: "size-amel-2",
        name: "4-5 ft",
        images: [
          "https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 5,
        price: 12400,
      },
    ],
    createdAt: "2026-11-05T11:30:00Z",
    updatedAt: "2026-11-22T15:10:00Z",
  },
  {
    id: "prod-apple-bramley",
    name: "Apple Bramley Tree",
    description:
      "Classic heavy-cropping culinary apple tree with crisp tart fruit and resilient spring blossom for sunny garden borders.",
    images: [
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80",
    ],
    price: 7800,
    categoryId: "cat-fruit-nut",
    sizes: [
      {
        id: "size-bram-1",
        name: "2-3 ft",
        images: [
          "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 18,
        price: 7800,
      },
      {
        id: "size-bram-2",
        name: "5-6 ft",
        images: [
          "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 7,
        price: 9600,
      },
    ],
    createdAt: "2026-11-07T08:45:00Z",
    updatedAt: "2026-11-23T18:00:00Z",
  },
  {
    id: "prod-citrus-calamondin",
    name: "Calamondin Orange Citrus Tree",
    description:
      "Fragrant evergreen patio citrus tree bearing white blossom and ornamental bright oranges year-round in sheltered sunny spots.",
    images: [
      "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
    ],
    price: 6800,
    categoryId: "cat-citrus",
    sizes: [
      {
        id: "size-citrus-1",
        name: "60-80 cm Potted",
        images: [
          "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 14,
        price: 6800,
      },
    ],
    createdAt: "2026-11-10T10:15:00Z",
    updatedAt: "2026-11-24T10:15:00Z",
  },
  {
    id: "prod-native-hedging-pack",
    name: "Native Bare Rooted Hedging Pack",
    description:
      "Mixed wildlife-friendly hedging bundle curated for rapid boundary screening, wind protection, and seasonal berries.",
    images: [
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    ],
    price: 12000,
    categoryId: "cat-hedging-root",
    sizes: [
      {
        id: "size-hedge-10",
        name: "10 Pack",
        images: [
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 0,
        price: 12000,
      },
      {
        id: "size-hedge-25",
        name: "25 Pack",
        images: [
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
        ],
        quantity: 0,
        price: 26500,
      },
    ],
    createdAt: "2026-11-11T16:00:00Z",
    updatedAt: "2026-11-26T14:25:00Z",
  },
];
