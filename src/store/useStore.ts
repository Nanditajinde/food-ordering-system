import { create } from 'zustand';

// Types
export interface Dish {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  restaurantId: string;
  restaurantName: string;
  vibes: string[];
  diet: 'veg' | 'non-veg' | 'vegan';
  category: string;
  rating?: number;
  preparationTime: number; // in mins
}

export interface CartItem {
  dish: Dish;
  quantity: number;
  customization?: {
    size?: string;
    spiceLevel?: string;
    addons?: string[];
  };
}

export interface SquadMember {
  id: string;
  name: string;
  avatar: string;
  color: string;
  isHost?: boolean;
  status: 'active' | 'typing' | 'idle';
}

export interface SquadCartItem {
  id: string; // unique cart item id
  dish: Dish;
  quantity: number;
  addedBy: string; // member id
  addedByName: string;
  customization?: {
    size?: string;
    spiceLevel?: string;
    addons?: string[];
  };
  votes: { [memberId: string]: 'like' | 'dislike' };
}

export interface Drop {
  id: string;
  name: string;
  description: string;
  price: number;
  restaurantName: string;
  image: string;
  totalQuantity: number;
  quantityLeft: number;
  status: 'upcoming' | 'live' | 'sold-out';
  startTime: number; // timestamp
  reminderSet: boolean;
}

export interface Order {
  id: string;
  restaurantName: string;
  items: { name: string; quantity: number; price: number }[];
  totalPrice: number;
  status: 'placed' | 'preparing' | 'delivering' | 'arrived';
  eta: number; // minutes left
  timestamp: number;
  isSquad: boolean;
  riderName?: string;
  riderPhone?: string;
  riderCoords?: [number, number]; // [x, y] on map grid
  messages: { sender: 'rider' | 'user'; text: string; time: string }[];
}

export interface Challenge {
  id: string;
  text: string;
  progress: number;
  target: number;
  rewardXP: number;
  completed: boolean;
}

interface AppState {
  // Navigation
  activeTab: 'swipe' | 'squad' | 'drops' | 'chaos' | 'profile' | 'tracking';
  setActiveTab: (tab: 'swipe' | 'squad' | 'drops' | 'chaos' | 'profile' | 'tracking') => void;

  // Search & Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;

  // Dishes Data
  dishes: Dish[];
  restaurants: { id: string; name: string; rating: string; cover: string; stories: string[] }[];
  voteDishVibe: (dishId: string, vibe: string) => void;
  
  // User Profile & Gamification
  userXP: number;
  userStreak: number;
  userRank: string;
  userBadges: string[];
  challenges: Challenge[];
  spinAvailable: boolean;
  lastSpinReward: string | null;
  addXP: (amount: number) => void;
  completeChallenge: (id: string) => void;
  setSpinAvailable: (available: boolean) => void;
  setLastSpinReward: (reward: string | null) => void;

  // Solo Cart
  cart: CartItem[];
  addToCart: (dish: Dish, customization?: CartItem['customization']) => void;
  removeFromCart: (dishId: string) => void;
  updateCartQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;

  // Squad Mode
  inSquad: boolean;
  roomCode: string | null;
  squadMembers: SquadMember[];
  squadCart: SquadCartItem[];
  startSquadSession: () => void;
  joinSquadSession: (code: string) => boolean;
  leaveSquadSession: () => void;
  addToSquadCart: (dish: Dish, customization?: CartItem['customization']) => void;
  removeFromSquadCart: (itemId: string) => void;
  voteSquadItem: (itemId: string, memberId: string, vote: 'like' | 'dislike') => void;
  simulateSquadJoin: () => void;
  simulateSquadActivity: () => void;
  squadSimTimer: NodeJS.Timeout | null;
  setSquadSimTimer: (timer: NodeJS.Timeout | null) => void;

  // Hype Drops
  drops: Drop[];
  toggleDropReminder: (id: string) => void;
  purchaseDrop: (id: string) => void;
  tickDrops: () => void;

  // Notifications / Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Order & Live Tracking
  currentOrder: Order | null;
  placeOrder: (isSquad?: boolean) => void;
  updateOrderStatus: (status: Order['status']) => void;
  addRiderMessage: (text: string) => void;
  simulateRiderMovement: () => void;
  trackingSimTimer: NodeJS.Timeout | null;
  setTrackingSimTimer: (timer: NodeJS.Timeout | null) => void;
  clearCurrentOrder: () => void;
}

// Initial Mock Data
const MOCK_RESTAURANTS = [
  {
    id: 'r1',
    name: 'The Hype Kitchen',
    rating: '4.8',
    cuisine: 'Fusion & Loaded Fries',
    location: 'Indiranagar',
    eta: '20-25 mins',
    cover: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'r2',
    name: 'Lean Machine Co.',
    rating: '4.5',
    cuisine: 'Healthy Bowls & Keto',
    location: 'Koramangala',
    eta: '15-20 mins',
    cover: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'r3',
    name: 'Spice Route Biryani',
    rating: '4.9',
    cuisine: 'Authentic Dum Biryani',
    location: 'HSR Layout',
    eta: '25-30 mins',
    cover: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'r4',
    name: 'Sweet Tribe Waffles',
    rating: '4.6',
    cuisine: 'Desserts & Bubble Waffles',
    location: 'Church Street',
    eta: '15-20 mins',
    cover: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'r5',
    name: 'Urban Taco Tribe',
    rating: '4.7',
    cuisine: 'Mexican Tacos & Burritos',
    location: 'MG Road',
    eta: '20-25 mins',
    cover: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'r6',
    name: 'Zen Ramen & Sushi Bar',
    rating: '4.8',
    cuisine: 'Japanese Ramen & Sushi',
    location: 'JP Nagar',
    eta: '25-30 mins',
    cover: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=1200&q=80',
    stories: [
      'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80'
    ]
  }
];

const MOCK_DISHES: Dish[] = [
  {
    id: 'd1',
    name: 'Butter Chicken Loaded Fries',
    price: 249,
    description: 'Crispy waffle fries drenched in rich, creamy butter chicken gravy, loaded with shredded chicken and cheese. Absolute food coma.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '💸 Worth it', '🥵 Spicy AF'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 20
  },
  {
    id: 'd2',
    name: 'Mac & Cheese Momos',
    price: 199,
    description: 'Pan-fried momos stuffed with 3-cheese macaroni and dynamic herbs. Served with spicy sriracha mayo.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 15
  },
  {
    id: 'd3',
    name: 'Szechuan Chili Paneer Burger',
    price: 189,
    description: 'Crispy fried paneer patty glazed in fiery Szechuan chili sauce, topped with cucumber ribbons and cabbage slaw on a brioche bun.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '🥵 Spicy AF'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 18
  },
  {
    id: 'd4',
    name: 'Truffle Loaded Nachos',
    price: 229,
    description: 'Crispy tortilla chips smothered in truffle queso, jalapeños, black beans, and a smoky chipotle drizzle.',
    image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 16
  },
  {
    id: 'd5',
    name: 'Smoky BBQ Chicken Flatbread',
    price: 269,
    description: 'Wood-fired flatbread with charred chicken, caramelized onions, mozzarella, and a sticky barbecue glaze.',
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 17
  },
  {
    id: 'd6',
    name: 'Peri-Peri Paneer Quesadilla',
    price: 219,
    description: 'Golden grilled quesadilla filled with spiced paneer, cheddar, caramelized onions, and green chutney.',
    image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '🥵 Spicy AF'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 14
  },
  {
    id: 'd7',
    name: 'Crispy Chicken Caesar Wrap',
    price: 239,
    description: 'Crispy chicken, romaine, parmesan, and caesar dressing wrapped in a warm toasted tortilla.',
    image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 13
  },
  {
    id: 'd8',
    name: 'Korean Corn Rice Bowl',
    price: 209,
    description: 'Steamed rice topped with sweetcorn, crispy tofu, gochujang glaze, sesame, and scallions.',
    image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'vegan',
    category: 'Fusion',
    preparationTime: 16
  },
  {
    id: 'd9',
    name: 'Chili Garlic Potatoes',
    price: 149,
    description: 'Crispy potato wedges tossed in chili garlic sauce with a sprinkle of crispy herbs.',
    image: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '😴 Mid'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 12
  },
  {
    id: 'd10',
    name: 'Mini Biryani Sliders',
    price: 259,
    description: 'Two mini sliders stacked with spiced mince, pickled onions, and mint yogurt on soft buns.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r1',
    restaurantName: 'The Hype Kitchen',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 19
  },
  {
    id: 'd11',
    name: 'Avocado Protein Power Bowl',
    price: 349,
    description: 'Grilled herb tofu/chicken, fresh sliced avocado, organic quinoa, edamame, and broccoli with a tangy tahini dressing.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 12
  },
  {
    id: 'd12',
    name: 'Low Carb Keto Salad Bowl',
    price: 329,
    description: 'Boiled egg whites, double chicken breast, spinach, feta cheese, cucumber slices, olives, and olive oil vinaigrette.',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 10
  },
  {
    id: 'd13',
    name: 'Green Goddess Chicken Bowl',
    price: 319,
    description: 'Herb-marinated grilled chicken with quinoa, kale, roasted vegetables, and a bright green dressing.',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 11
  },
  {
    id: 'd14',
    name: 'Tofu Buddha Power Plate',
    price: 299,
    description: 'Crispy tofu, soba noodles, edamame, shredded carrot, and sesame dressing in a balanced power plate.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 13
  },
  {
    id: 'd15',
    name: 'Chicken Pesto Zoodles',
    price: 339,
    description: 'Zucchini noodles tossed with grilled chicken, basil pesto, cherry tomatoes, and parmesan crisp.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 12
  },
  {
    id: 'd16',
    name: 'Protein Chia Parfait',
    price: 189,
    description: 'Layered chia pudding, Greek yogurt, berries, honey, and crunchy nuts for a light high-protein treat.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'veg',
    category: 'Healthy',
    preparationTime: 8
  },
  {
    id: 'd17',
    name: 'Lentil Quinoa Crunch Bowl',
    price: 269,
    description: 'Warm lentils, quinoa, cucumber, pumpkin seeds, and roasted vegetables with lemon herb dressing.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 10
  },
  {
    id: 'd18',
    name: 'Turkey Taco Lettuce Wraps',
    price: 289,
    description: 'Lean turkey mince with taco seasoning, salsa fresca, avocado mash, and crisp lettuce cups.',
    image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🔥 Slaps', '🌱 Guilt-free'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 14
  },
  {
    id: 'd19',
    name: 'Superfood Falafel Plate',
    price: 279,
    description: 'Crispy falafel, hummus, pickled onions, cucumber, tomato, and tahini drizzle served on a bed of greens.',
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 15
  },
  {
    id: 'd20',
    name: 'Mediterranean Chicken Skillet',
    price: 329,
    description: 'Sautéed chicken with olives, zucchini, peppers, feta, and oregano over a warm grain base.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r2',
    restaurantName: 'Lean Machine Co.',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 18
  },
  {
    id: 'd21',
    name: 'Fiery Chettinad Dum Biryani',
    price: 299,
    description: 'Fragrant Basmati rice cooked with authentic Chettinad whole spices and marinated chicken/paneer. Served with dahi raita.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '🥵 Spicy AF'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 25
  },
  {
    id: 'd22',
    name: 'Hyderabadi Chicken 65 Rice Box',
    price: 279,
    description: 'Crispy chicken 65 paired with aromatic rice, raita, and a strong masala punch.',
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 20
  },
  {
    id: 'd23',
    name: 'Paneer Tikka Rice Pot',
    price: 249,
    description: 'Smoky paneer tikka served over saffron rice with onion salad and mint chutney.',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '😴 Mid'],
    diet: 'veg',
    category: 'Biryani',
    preparationTime: 18
  },
  {
    id: 'd24',
    name: 'Mutton Keema Pao',
    price: 309,
    description: 'Spiced minced mutton packed into soft buns with fried shallots and coriander.',
    image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 16
  },
  {
    id: 'd25',
    name: 'Coconut Fish Curry Bowl',
    price: 329,
    description: 'Flaky fish in coconut gravy with basmati rice and pickled onions for a rich coastal bite.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '🥵 Spicy AF'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 22
  },
  {
    id: 'd26',
    name: 'Guntur Chicken Biryani',
    price: 319,
    description: 'Basmati rice layered with guntur chili-marinated chicken and slow-cooked spices.',
    image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '🥵 Spicy AF'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 24
  },
  {
    id: 'd27',
    name: 'Egg Biryani Royale',
    price: 229,
    description: 'Aromatic rice with spiced eggs, fried onions, and a burst of masala from slow caramelized layers.',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 17
  },
  {
    id: 'd28',
    name: 'Lucknowi Galouti Kebab Plate',
    price: 289,
    description: 'Fine minced kebabs with saffron naan, onions, and a mint-coriander chutney.',
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 19
  },
  {
    id: 'd29',
    name: 'Chicken Shawarma Rice Bowl',
    price: 259,
    description: 'Warm rice topped with shawarma chicken, garlic sauce, pickled cucumber, and crisp herbs.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'non-veg',
    category: 'Biryani',
    preparationTime: 15
  },
  {
    id: 'd30',
    name: 'Tandoori Paneer Khichdi',
    price: 239,
    description: 'Comforting khichdi with smoky paneer tikka, ghee, and a side of tomato chutney.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r3',
    restaurantName: 'Spice Route Biryani',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'veg',
    category: 'Biryani',
    preparationTime: 14
  },
  {
    id: 'd31',
    name: 'Nutella Marshmallow Waffle',
    price: 179,
    description: 'Freshly baked bubble waffle, loaded with Nutella, toasted marshmallows, chocolate chips, and a scoop of vanilla ice cream.',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 15
  },
  {
    id: 'd32',
    name: 'Strawberry Cheesecake Waffle',
    price: 169,
    description: 'Warm waffle crowned with whipped cream, berry compote, and a thick slice of cheesecake.',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 14
  },
  {
    id: 'd33',
    name: 'Dark Chocolate Brownie Sundae',
    price: 199,
    description: 'Brownie chunks, vanilla ice cream, fudge sauce, and chocolate sprinkles in a towering sundae.',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 10
  },
  {
    id: 'd34',
    name: 'Salted Caramel Pancake Stack',
    price: 189,
    description: 'Fluffy pancakes layered with salted caramel sauce and whipped cream.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 12
  },
  {
    id: 'd35',
    name: 'Mango Sticky Rice Crepe',
    price: 179,
    description: 'Soft crepe filled with mango slices, coconut cream, and sticky rice pearls.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 11
  },
  {
    id: 'd36',
    name: 'Cookie Dough Milkshake',
    price: 159,
    description: 'Thick milkshake topped with cookie dough chunks, frosting, and chocolate drizzle.',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 8
  },
  {
    id: 'd37',
    name: 'Churro Funnel Cake',
    price: 149,
    description: 'Warm funnel cake dusted with cinnamon sugar and served with caramel dip.',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 9
  },
  {
    id: 'd38',
    name: 'Mini Donut Tower',
    price: 169,
    description: 'A stack of cinnamon mini donuts finished with glaze and candy crunch.',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 10
  },
  {
    id: 'd39',
    name: 'Berry Cheesecake Toast',
    price: 139,
    description: 'Buttery toast topped with berry compote and creamy cheesecake frosting.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 7
  },
  {
    id: 'd40',
    name: 'Pistachio Gelato Cup',
    price: 129,
    description: 'Creamy pistachio gelato with roasted nuts and a tiny waffle crisp.',
    image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r4',
    restaurantName: 'Sweet Tribe Waffles',
    vibes: ['😴 Mid', '💸 Worth it'],
    diet: 'veg',
    category: 'Desserts',
    preparationTime: 6
  },
  {
    id: 'd41',
    name: 'Loaded Birria Tacos Triple',
    price: 319,
    description: 'Slow-cooked shredded beef/jackfruit tacos grilled in savory consommé broth with melted Oaxaca cheese, cilantro, and lime.',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 18
  },
  {
    id: 'd42',
    name: 'Chipotle Chicken Burrito Bowl',
    price: 269,
    description: 'Fluffy rice, marinated chicken, black beans, corn salsa, guac, and chipotle crema.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 16
  },
  {
    id: 'd43',
    name: 'Jackfruit Street Taco Trio',
    price: 239,
    description: 'Charred jackfruit tacos with pickled onions, cilantro, lime, and smoky salsa verde.',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'vegan',
    category: 'Fusion',
    preparationTime: 13
  },
  {
    id: 'd44',
    name: 'Elote Quesadilla',
    price: 219,
    description: 'Toasted tortilla packed with sweet corn, cheddar, crema, chili flakes, and lime.',
    image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '😴 Mid'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 12
  },
  {
    id: 'd45',
    name: 'Crunchy Fish Tacos',
    price: 289,
    description: 'Crispy fish fillet tacos with slaw, pickled jalapeños, and chipotle aioli.',
    image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 15
  },
  {
    id: 'd46',
    name: 'Loaded Nacho Supreme',
    price: 249,
    description: 'Tortilla chips buried under queso, beans, pico de gallo, guac, and sour cream.',
    image: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 14
  },
  {
    id: 'd47',
    name: 'Veggie Fajita Wrap',
    price: 229,
    description: 'Sautéed peppers, onions, beans, and cheese wrapped in a warm tortilla.',
    image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 13
  },
  {
    id: 'd48',
    name: 'Smoked Pulled Pork Taco Box',
    price: 299,
    description: 'Three smoky pork tacos with slaw, pickled onions, and a side of chili fries.',
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Fusion',
    preparationTime: 17
  },
  {
    id: 'd49',
    name: 'Guacamole Corn Salad',
    price: 199,
    description: 'Charred corn, black beans, avocado, herbs, and lime in a bright salad bowl.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'vegan',
    category: 'Fusion',
    preparationTime: 10
  },
  {
    id: 'd50',
    name: 'Chili Lime Fries',
    price: 159,
    description: 'Crispy fries dusted with chili lime seasoning and served with smoky dip.',
    image: 'https://images.unsplash.com/photo-1576107232684-2f9c4d5e5a7d?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r5',
    restaurantName: 'Urban Taco Tribe',
    vibes: ['🔥 Slaps', '😴 Mid'],
    diet: 'veg',
    category: 'Fusion',
    preparationTime: 9
  },
  {
    id: 'd51',
    name: 'Rich Tonkotsu Black Garlic Ramen',
    price: 389,
    description: 'Hand-pulled wheat noodles immersed in 18-hour simmered pork/mushroom broth, topped with chashu, tender egg, bamboo shoots, and black garlic oil.',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🌱 Guilt-free', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 22
  },
  {
    id: 'd52',
    name: 'Miso Mushroom Ramen',
    price: 299,
    description: 'Silky broth with shiitake, tofu, bamboo shoots, and spring onions over hand-pulled noodles.',
    image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 18
  },
  {
    id: 'd53',
    name: 'Truffle Salmon Sushi Bowl',
    price: 369,
    description: 'Sushi rice with truffle salmon, avocado, cucumber, edamame, and yuzu dressing.',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['💸 Worth it', '🌱 Guilt-free'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 20
  },
  {
    id: 'd54',
    name: 'Spicy Tuna Roll Platter',
    price: 349,
    description: 'Fresh tuna rolls layered with avocado, sesame, and a bright sriracha glaze.',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 16
  },
  {
    id: 'd55',
    name: 'Sesame Chicken Udon',
    price: 329,
    description: 'Wok-charred chicken udon with sesame sauce, scallions, and a glossy soy finish.',
    image: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['💸 Worth it', '😴 Mid'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 19
  },
  {
    id: 'd56',
    name: 'Veg Tempura Bento',
    price: 279,
    description: 'Crispy tempura vegetables, rice, pickles, and a tangy soy glaze in a balanced bento.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'veg',
    category: 'Healthy',
    preparationTime: 15
  },
  {
    id: 'd57',
    name: 'Wasabi Prawn Rice Bowl',
    price: 339,
    description: 'Warm rice topped with prawns, cucumber, avocado, and a wasabi-lime dressing.',
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🔥 Slaps', '💸 Worth it'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 17
  },
  {
    id: 'd58',
    name: 'Crab Avocado Maki',
    price: 319,
    description: 'Delicate maki rolls filled with crab, avocado, cucumber, and sesame crisp.',
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['💸 Worth it', '🌱 Guilt-free'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 14
  },
  {
    id: 'd59',
    name: 'Yuzu Tofu Salad',
    price: 249,
    description: 'Crisp greens, tofu cubes, pickled vegetables, sesame, and a bright yuzu dressing.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['🌱 Guilt-free', '😴 Mid'],
    diet: 'vegan',
    category: 'Healthy',
    preparationTime: 12
  },
  {
    id: 'd60',
    name: 'Teriyaki Salmon Donburi',
    price: 359,
    description: 'Glazed salmon over rice with pickled vegetables, soft egg, and seaweed garnish.',
    image: 'https://images.unsplash.com/photo-1611143669185-5d1a0b5f5d14?w=800&auto=format&fit=crop&q=80',
    restaurantId: 'r6',
    restaurantName: 'Zen Ramen & Sushi Bar',
    vibes: ['💸 Worth it', '🌱 Guilt-free'],
    diet: 'non-veg',
    category: 'Healthy',
    preparationTime: 18
  }
];

const MOCK_CHALLENGES: Challenge[] = [
  { id: 'c1', text: 'Order from 3 different spots this week', progress: 1, target: 3, rewardXP: 150, completed: false },
  { id: 'c2', text: 'Complete a Squad Order with 3+ friends', progress: 0, target: 1, rewardXP: 300, completed: false },
  { id: 'c3', text: 'Order a "Guilt-free" tagged dish', progress: 0, target: 1, rewardXP: 100, completed: false },
  { id: 'c4', text: 'Maintain a 5-day ordering streak', progress: 3, target: 5, rewardXP: 250, completed: false }
];

export const useStore = create<AppState>((set, get) => ({
  // Navigation
  activeTab: 'swipe',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Search & Filter
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  selectedCategory: 'All',
  setSelectedCategory: (category) => set({ selectedCategory: category }),

  // Data lists
  dishes: MOCK_DISHES,
  restaurants: MOCK_RESTAURANTS,
  voteDishVibe: (dishId, vibe) => {
    set({
      dishes: get().dishes.map((dish) => {
        if (dish.id === dishId) {
          const vibes = dish.vibes.includes(vibe)
            ? dish.vibes.filter((v) => v !== vibe)
            : [...dish.vibes, vibe];
          return { ...dish, vibes };
        }
        return dish;
      })
    });
  },

  // User Profile
  userXP: 420,
  userStreak: 3,
  userRank: 'Street Food Cadet',
  userBadges: ['Early Tribe Member', 'Spice Warrior'],
  challenges: MOCK_CHALLENGES,
  spinAvailable: false,
  lastSpinReward: null,

  addXP: (amount) => {
    const nextXP = get().userXP + amount;
    let newRank = get().userRank;
    if (nextXP >= 1500) {
      newRank = 'Tribe Chief';
    } else if (nextXP >= 800) {
      newRank = 'Flavor Pioneer';
    } else if (nextXP >= 400) {
      newRank = 'Food Hunter';
    }
    set({ userXP: nextXP, userRank: newRank });
  },

  completeChallenge: (id) => {
    const updated = get().challenges.map((c) => {
      if (c.id === id && !c.completed) {
        get().addXP(c.rewardXP);
        // Add badges for milestones
        let extraBadge = '';
        if (id === 'c2') extraBadge = 'Squad Commander';
        if (id === 'c3') extraBadge = 'Health Catalyst';

        const updatedBadges = extraBadge && !get().userBadges.includes(extraBadge) 
          ? [...get().userBadges, extraBadge]
          : get().userBadges;

        return { ...c, progress: c.target, completed: true };
      }
      return c;
    });
    set({ challenges: updated });
  },

  setSpinAvailable: (available) => set({ spinAvailable: available }),
  setLastSpinReward: (reward) => set({ lastSpinReward: reward }),

  // Toast notification
  toastMessage: null,
  showToast: (msg) => {
    set({ toastMessage: msg });
    setTimeout(() => {
      set({ toastMessage: null });
    }, 2500);
  },

  // Solo Cart
  cart: [],
  addToCart: (dish, customization) => {
    const currentCart = get().cart;
    const existing = currentCart.find((item) => item.dish.id === dish.id);
    if (existing) {
      set({
        cart: currentCart.map((item) =>
          item.dish.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      });
    } else {
      set({ cart: [...currentCart, { dish, quantity: 1, customization }] });
    }
    get().showToast(`🛒 Added "${dish.name}" to cart!`);
  },

  removeFromCart: (dishId) => {
    set({ cart: get().cart.filter((item) => item.dish.id !== dishId) });
  },

  updateCartQuantity: (dishId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(dishId);
      return;
    }
    set({
      cart: get().cart.map((item) =>
        item.dish.id === dishId ? { ...item, quantity } : item
      )
    });
  },

  clearCart: () => set({ cart: [] }),

  // Squad Mode
  inSquad: false,
  roomCode: null,
  squadMembers: [],
  squadCart: [],
  squadSimTimer: null,
  setSquadSimTimer: (timer) => set({ squadSimTimer: timer }),

  startSquadSession: () => {
    const code = 'SQUAD-' + Math.floor(1000 + Math.random() * 9000);
    const host: SquadMember = {
      id: 'user_host',
      name: 'You (Host)',
      avatar: '👑',
      color: 'bg-indigo-500',
      status: 'active'
    };
    set({
      inSquad: true,
      roomCode: code,
      squadMembers: [host],
      squadCart: [],
      activeTab: 'squad'
    });

    // Start background simulation of members joining
    setTimeout(() => {
      get().simulateSquadJoin();
    }, 1500);
  },

  joinSquadSession: (code) => {
    if (!code || code.length < 5) return false;
    const host: SquadMember = {
      id: 'member_host',
      name: 'Aarav',
      avatar: '🥑',
      color: 'bg-green-500',
      status: 'active'
    };
    const you: SquadMember = {
      id: 'user_host',
      name: 'You',
      avatar: '😎',
      color: 'bg-indigo-500',
      status: 'active'
    };
    set({
      inSquad: true,
      roomCode: code.toUpperCase(),
      squadMembers: [host, you],
      squadCart: [
        {
          id: 'sc_init_1',
          dish: MOCK_DISHES[0], // Loaded fries
          quantity: 1,
          addedBy: 'member_host',
          addedByName: 'Aarav',
          votes: { member_host: 'like' }
        }
      ],
      activeTab: 'squad'
    });

    // Start background simulation of more members
    setTimeout(() => {
      get().simulateSquadJoin();
    }, 2000);

    return true;
  },

  leaveSquadSession: () => {
    const timer = get().squadSimTimer;
    if (timer) {
      clearInterval(timer);
    }
    set({
      inSquad: false,
      roomCode: null,
      squadMembers: [],
      squadCart: [],
      squadSimTimer: null
    });
  },

  addToSquadCart: (dish, customization) => {
    if (!get().inSquad) return;
    const currentSquadCart = get().squadCart;
    const itemId = 'sc_' + Date.now();
    const newItem: SquadCartItem = {
      id: itemId,
      dish,
      quantity: 1,
      addedBy: 'user_host',
      addedByName: 'You',
      customization,
      votes: { user_host: 'like' }
    };
    set({ squadCart: [...currentSquadCart, newItem] });
    get().showToast(`👥 Added "${dish.name}" to Squad Cart!`);
  },

  removeFromSquadCart: (itemId) => {
    set({ squadCart: get().squadCart.filter((item) => item.id !== itemId) });
  },

  voteSquadItem: (itemId, memberId, vote) => {
    set({
      squadCart: get().squadCart.map((item) => {
        if (item.id === itemId) {
          const currentVotes = { ...item.votes };
          if (currentVotes[memberId] === vote) {
            delete currentVotes[memberId]; // toggle vote off
          } else {
            currentVotes[memberId] = vote;
          }
          return { ...item, votes: currentVotes };
        }
        return item;
      })
    });
  },

  simulateSquadJoin: () => {
    if (!get().inSquad) return;
    const currentMembers = get().squadMembers;
    
    // Add Priya
    const newMember1: SquadMember = {
      id: 'member_priya',
      name: 'Priya',
      avatar: '🍕',
      color: 'bg-pink-500',
      status: 'active'
    };

    set({ squadMembers: [...currentMembers, newMember1] });

    // Schedule Ishaan joining and active simulated events
    setTimeout(() => {
      if (!get().inSquad) return;
      const newMember2: SquadMember = {
        id: 'member_ishaan',
        name: 'Ishaan',
        avatar: '🌶️',
        color: 'bg-orange-500',
        status: 'active'
      };
      set({ squadMembers: [...get().squadMembers, newMember2] });
      
      // Start polling activity simulator
      const activityInterval = setInterval(() => {
        get().simulateSquadActivity();
      }, 7000);
      get().setSquadSimTimer(activityInterval);
    }, 3000);
  },

  simulateSquadActivity: () => {
    if (!get().inSquad) return;
    const members = get().squadMembers.filter(m => m.id !== 'user_host');
    if (members.length === 0) return;

    // Pick random active member
    const activeMember = members[Math.floor(Math.random() * members.length)];
    
    // Set them to typing
    set({
      squadMembers: get().squadMembers.map(m => 
        m.id === activeMember.id ? { ...m, status: 'typing' } : m
      )
    });

    setTimeout(() => {
      if (!get().inSquad) return;
      // Revert typing state
      set({
        squadMembers: get().squadMembers.map(m => 
          m.id === activeMember.id ? { ...m, status: 'active' } : m
        )
      });

      const dice = Math.random();
      if (dice < 0.4) {
        // Simulated user adds an item
        const randomDish = MOCK_DISHES[Math.floor(Math.random() * MOCK_DISHES.length)];
        // Check if already in squad cart to increment
        const existing = get().squadCart.find(item => item.dish.id === randomDish.id && item.addedBy === activeMember.id);
        if (existing) {
          set({
            squadCart: get().squadCart.map(item => 
              item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item
            )
          });
        } else {
          const itemId = 'sc_' + Date.now();
          const votes: { [key: string]: 'like' | 'dislike' } = {};
          votes[activeMember.id] = 'like';
          
          set({
            squadCart: [...get().squadCart, {
              id: itemId,
              dish: randomDish,
              quantity: 1,
              addedBy: activeMember.id,
              addedByName: activeMember.name,
              votes
            }]
          });
        }
      } else if (dice < 0.8 && get().squadCart.length > 0) {
        // Simulated user votes on a random item in the cart
        const cartItems = get().squadCart;
        const randomItem = cartItems[Math.floor(Math.random() * cartItems.length)];
        
        // Don't vote if already voted
        if (!randomItem.votes[activeMember.id]) {
          const voteType = Math.random() > 0.15 ? 'like' : 'dislike';
          get().voteSquadItem(randomItem.id, activeMember.id, voteType);
        }
      }
    }, 2000);
  },

  // Hype Drops
  drops: [
    {
      id: 'dr1',
      name: 'Black Truffle Burgers',
      description: 'Gourmet smashed beef/mushroom patties glazed with authentic shaved black truffle butter, caramelized onions, and aged cheddar cheese. Highly limited drop.',
      price: 499,
      restaurantName: 'The Hype Kitchen',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80',
      totalQuantity: 50,
      quantityLeft: 14,
      status: 'live',
      startTime: Date.now() + 10 * 60 * 1000, // starting now for demo
      reminderSet: false
    },
    {
      id: 'dr2',
      name: 'Spicy Gochujang Biryani Pot',
      description: 'Fusion claypot dum biryani layered with Korean glazed fried chicken cubes, heavy sesame, kimchi raita, and red gochujang spices.',
      price: 349,
      restaurantName: 'Spice Route Biryani',
      image: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=800&auto=format&fit=crop&q=80',
      totalQuantity: 30,
      quantityLeft: 30,
      status: 'upcoming',
      startTime: Date.now() + 5 * 60 * 1000, // Starts in 5 mins
      reminderSet: false
    },
    {
      id: 'dr3',
      name: 'Red Velvet Bubble Sundae XL',
      description: 'Giant sundae glass layered with red velvet cake crumbles, warm bubble waffles, liquid chocolate sauce, vanilla-raspberry swirls, and gold leaves.',
      price: 279,
      restaurantName: 'Sweet Tribe Waffles',
      image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&auto=format&fit=crop&q=80',
      totalQuantity: 40,
      quantityLeft: 0,
      status: 'sold-out',
      startTime: Date.now() - 60 * 60 * 1000, // Started 1hr ago
      reminderSet: false
    }
  ],

  toggleDropReminder: (id) => {
    set({
      drops: get().drops.map(d => 
        d.id === id ? { ...d, reminderSet: !d.reminderSet } : d
      )
    });
  },

  purchaseDrop: (id) => {
    set({
      drops: get().drops.map(d => {
        if (d.id === id && d.quantityLeft > 0) {
          return { ...d, quantityLeft: d.quantityLeft - 1, status: d.quantityLeft - 1 === 0 ? 'sold-out' : d.status };
        }
        return d;
      })
    });
  },

  tickDrops: () => {
    const now = Date.now();
    set({
      drops: get().drops.map(d => {
        if (d.status === 'upcoming' && now >= d.startTime) {
          return { ...d, status: 'live' };
        }
        // Randomly simulate purchases for active drops
        if (d.status === 'live' && d.quantityLeft > 0 && Math.random() < 0.15) {
          const newQty = Math.max(0, d.quantityLeft - Math.floor(Math.random() * 2 + 1));
          return {
            ...d,
            quantityLeft: newQty,
            status: newQty === 0 ? 'sold-out' : 'live'
          };
        }
        return d;
      })
    });
  },

  // Order checkout & Live Tracking
  currentOrder: null,
  trackingSimTimer: null,
  setTrackingSimTimer: (timer) => set({ trackingSimTimer: timer }),

  placeOrder: (isSquad = false) => {
    const id = 'GT-' + Math.floor(100000 + Math.random() * 900000);
    let itemsList: { name: string; quantity: number; price: number }[] = [];
    let totalPrice = 0;

    if (isSquad) {
      itemsList = get().squadCart.map(item => ({
        name: `${item.dish.name} (${item.addedByName})`,
        quantity: item.quantity,
        price: item.dish.price
      }));
      totalPrice = get().squadCart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
      get().leaveSquadSession(); // Cleanup squad
    } else {
      itemsList = get().cart.map(item => ({
        name: item.dish.name,
        quantity: item.quantity,
        price: item.dish.price
      }));
      totalPrice = get().cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
      get().clearCart(); // Cleanup cart
    }

    // Set order object
    const newOrder: Order = {
      id,
      restaurantName: isSquad ? 'Squad Joint' : (MOCK_DISHES[0].restaurantName),
      items: itemsList,
      totalPrice,
      status: 'placed',
      eta: 25,
      timestamp: Date.now(),
      isSquad,
      riderName: 'Sunny Kumar',
      riderPhone: '+91 98765 43210',
      riderCoords: [10, 80], // Start coordinate
      messages: [
        { sender: 'rider', text: 'Hi! I have received your order details. I am on my way to the restaurant.', time: 'Just now' }
      ]
    };

    set({
      currentOrder: newOrder,
      activeTab: 'tracking'
    });

    // Award XP
    get().addXP(100);
    // Increment order challenge progress
    set({
      challenges: get().challenges.map(c => {
        if (c.id === 'c1') {
          const newProg = Math.min(c.target, c.progress + 1);
          return { ...c, progress: newProg, completed: newProg === c.target };
        }
        if (isSquad && c.id === 'c2') {
          return { ...c, progress: 1, completed: true };
        }
        return c;
      })
    });

    // Enable wheel spin after ordering
    set({ spinAvailable: true, lastSpinReward: null });

    // Start tracking map & rider movement simulation
    setTimeout(() => {
      get().simulateRiderMovement();
    }, 1000);
  },

  updateOrderStatus: (status) => {
    if (!get().currentOrder) return;
    set({
      currentOrder: { ...get().currentOrder!, status }
    });
  },

  addRiderMessage: (text) => {
    if (!get().currentOrder) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    set({
      currentOrder: {
        ...get().currentOrder!,
        messages: [...get().currentOrder!.messages, { sender: 'user', text, time: nowStr }]
      }
    });

    // Mock rider reply after 2-3s
    setTimeout(() => {
      if (!get().currentOrder) return;
      let reply = "Alright, got it!";
      if (text.toLowerCase().includes('spicy') || text.toLowerCase().includes('extra')) {
        reply = "I've told the restaurant, they are adding it now!";
      } else if (text.toLowerCase().includes('where') || text.toLowerCase().includes('location')) {
        reply = "Just picked up the package. Navigating through traffic now, will reach in 10 mins.";
      } else if (text.toLowerCase().includes('gate') || text.toLowerCase().includes('security')) {
        reply = "Sure, I will leave it at the gate and call you.";
      }
      set({
        currentOrder: {
          ...get().currentOrder!,
          messages: [...get().currentOrder!.messages, { sender: 'rider', text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
        }
      });
    }, 2500);
  },

  simulateRiderMovement: () => {
    const interval = setInterval(() => {
      const order = get().currentOrder;
      if (!order) {
        clearInterval(interval);
        return;
      }

      const [x, y] = order.riderCoords || [10, 80];
      let newX = x;
      let newY = y;
      let nextStatus = order.status;
      let nextEta = order.eta;

      // Coordinate path: Start [10,80] -> Restaurant [40, 50] -> User Home [80, 20]
      if (order.status === 'placed') {
        nextStatus = 'preparing';
        nextEta = 20;
      } else if (order.status === 'preparing') {
        // Move towards restaurant at [40, 50]
        if (newX < 40) newX += 5;
        if (newY > 50) newY -= 5;
        
        if (newX >= 40 && newY <= 50) {
          nextStatus = 'delivering';
          nextEta = 12;
          order.messages.push({
            sender: 'rider',
            text: "Food is packed and hot! I am starting my ride to your location.",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      } else if (order.status === 'delivering') {
        // Move towards User Home at [80, 20]
        if (newX < 80) newX += 4;
        if (newY > 20) newY -= 3;
        if (nextEta > 2) nextEta -= 1;

        if (newX >= 80 && newY <= 20) {
          nextStatus = 'arrived';
          nextEta = 0;
          order.messages.push({
            sender: 'rider',
            text: "I have arrived at your location! Please collect the fresh warm box.",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      } else if (order.status === 'arrived') {
        clearInterval(interval);
      }

      set({
        currentOrder: {
          ...order,
          status: nextStatus,
          eta: nextEta,
          riderCoords: [newX, newY]
        }
      });

    }, 6000);

    get().setTrackingSimTimer(interval);
  },

  clearCurrentOrder: () => {
    const timer = get().trackingSimTimer;
    if (timer) {
      clearInterval(timer);
    }
    set({
      currentOrder: null,
      trackingSimTimer: null
    });
  }
}));
