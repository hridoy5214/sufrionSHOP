import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ShoppingCart, 
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Star,
  MapPin, 
  Truck, 
  CheckCircle2, 
  Phone, 
  PhoneCall,
  Mail, 
  Facebook, 
  Instagram, 
  X,
  Plus,
  Minus,
  Filter,
  ArrowLeft,
  Play,
  Settings,
  Trash2,
  Upload,
  LogOut,
  LogIn,
  Tag,
  Download,
  FileText,
  MessageCircle,
  Video,
  LayoutDashboard,
  Globe,
  ShoppingBag,
  Users,
  CreditCard,
  Ticket,
  BarChart3,
  ShieldCheck,
  Leaf,
  Package,
  Send,
  History,
  Ban,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCcw,
  Loader2,
  Flame,
  Home,
  LayoutGrid,
  Bot,
  Cpu,
  Menu,
  User as UserIcon
} from 'lucide-react';

import jsPDF from 'jspdf';
import 'jspdf-autotable';

import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  serverTimestamp,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User
} from 'firebase/auth';
import { 
  ref, 
  uploadBytes, 
  uploadBytesResumable, 
  getDownloadURL 
} from 'firebase/storage';
import { db, auth, storage } from './lib/firebase';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { Product, CartItem, AppState, Category, UserProfile, Blog, SiteSettings, Order, Coupon, Transaction, CategoryItem } from './types';

const CATEGORIES: (Category | 'All')[] = ['All', 'Vegetables', 'Fruits', 'Ghee', 'Meat', 'Bakery', 'Snacks', 'Beverages', 'Oil', 'Rice', 'Honey', 'Nuts', 'Seeds', 'Sundarban Honey', 'Black Seed Honey', 'Lichu Flower Honey', 'Sidr Honey', 'Honeycomb', 'Spices'];
const REAL_CATEGORIES: Category[] = ['Vegetables', 'Fruits', 'Ghee', 'Meat', 'Bakery', 'Snacks', 'Beverages', 'Oil', 'Rice', 'Honey', 'Nuts', 'Seeds', 'Sundarban Honey', 'Black Seed Honey', 'Lichu Flower Honey', 'Sidr Honey', 'Honeycomb', 'Spices'];

const NAV_STRUCTURE = [
  { label: 'All Product', category: 'All' as any },
  { label: 'Ghee', category: 'Ghee' as Category },
  { 
    label: 'Honey', 
    category: 'Honey' as Category,
    subItems: [
      { label: 'Sundarban Honey', category: 'Sundarban' as Category },
      { label: 'Black Seed Honey', category: 'Black Seed' as Category },
      { label: 'Lichu Flower Honey', category: 'Lichu Flower' as Category },
      { label: 'Sidr Honey', category: 'Sidr' as Category },
      { label: 'Honeycomb', category: 'Honeycomb' as Category },
    ]
  },
  { 
    label: 'Nuts & Seeds', 
    category: 'Nuts' as Category,
    subItems: [
      { label: 'Cashew Nuts', category: 'Cashew' as Category },
      { label: 'Almonds', category: 'Almond' as Category },
      { label: 'Walnuts', category: 'Walnut' as Category },
      { label: 'Chia Seeds', category: 'Chia' as Category },
      { label: 'Pumpkin Seeds', category: 'Pumpkin' as Category },
      { label: 'Sunflower Seeds', category: 'Sunflower' as Category },
    ]
  },
  { 
    label: 'Spices', 
    category: 'Spices' as Category,
    subItems: [
      { label: 'Turmeric Powder', category: 'Turmeric' as Category },
      { label: 'Chili Powder', category: 'Chili' as Category },
      { label: 'Cumin Powder', category: 'Cumin' as Category },
      { label: 'Coriander Powder', category: 'Coriander' as Category },
      { label: 'Garam Masala', category: 'Garam Masala' as Category },
    ]
  },
  { label: 'Oil', category: 'Oil' as Category },
  { label: 'Rice', category: 'Rice' as Category },
];


const CATEGORY_ITEMS = [
  { name: 'Honey', nameBn: 'মধু', image: 'https://cdn-icons-png.flaticon.com/512/2157/2157077.png', category: 'Honey' },
  { name: 'Dates', nameBn: 'খেজুর', image: 'https://cdn-icons-png.flaticon.com/512/10046/10046559.png', category: 'Fruits' },
  { name: 'Spices', nameBn: 'মসলা', image: 'https://cdn-icons-png.flaticon.com/512/4260/4260172.png', category: 'Spices' },
  { name: 'Nuts & Seeds', nameBn: 'বাদাম ও বীজ', image: 'https://cdn-icons-png.flaticon.com/512/2909/2909772.png', category: 'Nuts' },
  { name: 'Beverage', nameBn: 'পানীয়', image: 'https://cdn-icons-png.flaticon.com/512/2405/2405479.png', category: 'Beverages' },
  { name: 'Rice', nameBn: 'চাল', image: 'https://cdn-icons-png.flaticon.com/512/2152/2152341.png', category: 'Rice' },
  { name: 'Oil & Ghee', nameBn: 'তেল ও ঘি', image: 'https://cdn-icons-png.flaticon.com/512/4264/4264703.png', category: 'Ghee' },
  { name: 'Fresh Fruits', nameBn: 'তাজা ফল', image: 'https://cdn-icons-png.flaticon.com/512/3594/3594895.png', category: 'Fruits' },
  { name: 'Organic Vegetables', nameBn: 'অর্গানিক সবজি', image: 'https://cdn-icons-png.flaticon.com/512/2329/2329841.png', category: 'Vegetables' },
];

const ProductCard = ({ 
  product, 
  lang, 
  setSelectedProduct, 
  setActiveImage, 
  setDetailQuantity, 
  setActiveTab, 
  addToCart,
  getDiscountedPrice,
  t
}: { 
  product: Product, 
  lang: 'en' | 'bn', 
  setSelectedProduct: (p: Product) => void,
  setActiveImage: (img: string) => void,
  setDetailQuantity: (q: number) => void,
  setActiveTab: (tab: 'description' | 'reviews') => void,
  addToCart: (p: Product) => void,
  getDiscountedPrice: (price: number, discount?: number) => number,
  t: any,
  key?: React.Key
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const slideTimer = useRef<any>(null);

  const allImages = useMemo(() => {
    const imgs = [product.image];
    if (product.images && product.images.length > 0) {
      product.images.forEach(img => {
        if (img && img !== product.image) imgs.push(img);
      });
    }
    return imgs;
  }, [product.image, product.images]);

  useEffect(() => {
    if (isHovered && allImages.length > 1) {
      slideTimer.current = setInterval(() => {
        setCurrentImageIndex(prev => (prev + 1) % allImages.length);
      }, 1500);
    } else {
      setCurrentImageIndex(0);
      if (slideTimer.current) clearInterval(slideTimer.current);
    }
    return () => {
      if (slideTimer.current) clearInterval(slideTimer.current);
    };
  }, [isHovered, allImages.length]);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="h-full"
    >
      <Card className="group h-full flex flex-col overflow-hidden border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-700 rounded-3xl sm:rounded-[2rem] bg-white relative">
        <div 
          className="aspect-square overflow-hidden relative cursor-pointer p-0"
          onClick={() => {
            setSelectedProduct(product);
            setActiveImage(allImages[currentImageIndex]);
            setDetailQuantity(1);
            setActiveTab('description');
          }}
        >
          {/* Floating Action Buttons */}
          <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
            <button 
              className="w-10 h-10 rounded-xl bg-white shadow-lg flex items-center justify-center text-slate-600 hover:text-primary transition-colors opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 duration-300"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedProduct(product);
                setActiveImage(product.image);
                setDetailQuantity(1);
                setActiveTab('description');
              }}
            >
              <Search className="w-5 h-5" />
            </button>
            <button 
              className="w-10 h-10 rounded-xl bg-primary text-white shadow-xl shadow-primary/30 flex items-center justify-center opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 duration-300 delay-75 hover:scale-110 active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product);
              }}
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.img 
              key={allImages[currentImageIndex]}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              src={allImages[currentImageIndex]} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </AnimatePresence>
          
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-20">
            {product.isOffer && (
              <div className="bg-orange-500 text-white text-[9px] sm:text-[11px] font-black px-2 sm:px-3 py-1 rounded-md uppercase shadow-lg">
                {lang === 'en' ? 'Offered Items' : 'অফার আইটেম'}
              </div>
            )}
            {product.isBestSelling && (
               <div className="bg-amber-500 text-white text-[9px] sm:text-[11px] font-black px-2 sm:px-3 py-1 rounded-md uppercase shadow-lg">
                BEST
              </div>
            )}
          </div>

          {product.discountPercentage && product.discountPercentage > 0 && (
            <div className="absolute top-2 right-2 z-20">
              <div className="bg-emerald-500 text-white text-[9px] sm:text-[11px] font-black px-2 sm:px-3 py-1 rounded-md shadow-lg">
                {lang === 'en' ? `Save ${product.discountPercentage}%` : `${product.discountPercentage}% সাশ্রয়`}
              </div>
            </div>
          )}

          {product.isStockOut && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center z-10">
              <Badge className="bg-slate-900 text-white border-none font-black px-6 py-2 text-xs rounded-full shadow-2xl">
                {lang === 'en' ? 'OUT OF STOCK' : 'স্টক আউট'}
              </Badge>
            </div>
          )}
          
          {allImages.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 px-2 z-10">
              {allImages.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentImageIndex ? 'w-6 bg-primary shadow-md' : 'w-1.5 bg-white shadow-sm'}`} 
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 flex flex-col gap-1 sm:gap-2 flex-1">
          <h3 className="text-[12px] sm:text-base font-bold text-slate-800 group-hover:text-primary transition-colors line-clamp-3 min-h-[2.25rem] sm:min-h-[3rem] leading-[1.2]">
            {lang === 'en' ? product.name : product.nameBn}
          </h3>
          
          <div className="flex flex-col gap-1 mt-auto">
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-primary font-black text-sm sm:text-xl">
                ৳{getDiscountedPrice(product.price, product.discountPercentage).toLocaleString()}
              </span>
              {product.discountPercentage && product.discountPercentage > 0 && (
                <span className="text-slate-400 line-through text-[10px] sm:text-sm font-medium">
                  ৳{product.price.toLocaleString()}
                </span>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-[10px] font-bold bg-slate-100 px-1.5 py-0.5 rounded-md">
                {lang === 'en' ? product.unit : product.unitBn}
              </span>
              {product.discountPercentage && product.discountPercentage > 0 && (
                <span className="text-emerald-500 text-[9px] sm:text-[10px] font-black uppercase">
                  -{product.discountPercentage}% OFF
                </span>
              )}
            </div>
          </div>
 
          <Button 
            disabled={product.isStockOut}
            className={`w-full mt-2 sm:mt-4 h-9 sm:h-12 px-1.5 sm:px-4 rounded-xl font-black transition-all duration-300 shadow-md flex items-center justify-center gap-1 sm:gap-2 ${product.isStockOut ? 'bg-slate-100 text-slate-400' : 'bg-[#004d3d] text-white hover:scale-105 active:scale-95 shadow-primary/20'}`}
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product);
            }}
          >
            <ShoppingCart className="w-3 h-3 sm:w-4 h-4" />
            <span className="text-[9px] sm:text-sm whitespace-nowrap tracking-tight">
              {lang === 'en' ? 'Add To Cart' : 'কার্টে যোগ করুন'}
            </span>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export default function App() {
  const [view, setView] = useState<AppState>('home');
  const [lang, setLang] = useState<'en' | 'bn'>('bn');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  // Auto-slide categories
  useEffect(() => {
    const slider = document.getElementById('category-slider');
    if (!slider) return;

    let isPaused = false;
    
    const sliderEl = slider;
    const onMouseEnter = () => { isPaused = true; };
    const onMouseLeave = () => { isPaused = false; };
    
    sliderEl.addEventListener('mouseenter', onMouseEnter);
    sliderEl.addEventListener('mouseleave', onMouseLeave);

    const interval = setInterval(() => {
      if (isPaused) return;
      
      if (sliderEl.scrollLeft + sliderEl.offsetWidth >= sliderEl.scrollWidth - 10) {
        sliderEl.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        sliderEl.scrollBy({ left: 280, behavior: 'smooth' });
      }
    }, 3500);

    return () => {
      clearInterval(interval);
      sliderEl.removeEventListener('mouseenter', onMouseEnter);
      sliderEl.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  
  // Firebase State
  const [products, setProducts] = useState<Product[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    topOffer: 'Free delivery on orders over 1000 BDT',
    topOfferBn: '১০০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি'
  });
  const [adminTab, setAdminTab] = useState<'products' | 'categories' | 'settings' | 'blogs' | 'orders' | 'customers' | 'coupons' | 'reports' | 'security' | 'ai'>('products');
  const [featuredCategories, setFeaturedCategories] = useState<CategoryItem[]>([]);
  
  const navData = useMemo(() => {
    // Standard translation strings for navigation labels
    const allLabel = lang === 'en' ? 'All Product' : 'সব পণ্য';
    
    if (featuredCategories.length === 0) {
      // Fallback to static structure if no dynamic categories from admin
      return NAV_STRUCTURE.map(item => {
        // Simple translation for static NAV_STRUCTURE
        let translatedLabel = item.label;
        if (item.label === 'All Product') translatedLabel = lang === 'en' ? 'All Product' : 'সব পণ্য';
        if (item.label === 'Ghee') translatedLabel = lang === 'en' ? 'Ghee' : 'ঘি';
        if (item.label === 'Honey') translatedLabel = lang === 'en' ? 'Honey' : 'মধু';
        if (item.label === 'Nuts & Seeds') translatedLabel = lang === 'en' ? 'Nuts & Seeds' : 'বাদাম ও বীজ';
        if (item.label === 'Spices') translatedLabel = lang === 'en' ? 'Spices' : 'মশলা';
        if (item.label === 'Oil') translatedLabel = lang === 'en' ? 'Oil' : 'তেল';
        if (item.label === 'Rice') translatedLabel = lang === 'en' ? 'Rice' : 'চাল';

        return {
          ...item,
          label: translatedLabel,
          subItems: item.subItems?.map(sub => ({
            ...sub,
            label: sub.label // You might want more specific translations here if needed
          }))
        };
      });
    }

    const baseNav = [
      { label: allLabel, category: 'All' as any }
    ];

    const mainCategories = featuredCategories.filter(c => !c.parentId);
    const dynamicNav = mainCategories.map(main => {
      const subItems = featuredCategories
        .filter(sub => sub.parentId === main.id)
        .map(sub => ({
          label: lang === 'en' ? sub.name : sub.nameBn,
          category: sub.category as Category
        }));
      
      return {
        label: lang === 'en' ? main.name : main.nameBn,
        category: main.category as Category,
        subItems: subItems.length > 0 ? subItems : undefined
      };
    });

    return [...baseNav, ...dynamicNav];
  }, [featuredCategories, lang]);

  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [categoryFormData, setCategoryFormData] = useState<Partial<CategoryItem>>({
    name: '',
    nameBn: '',
    image: '',
    category: ''
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isAddBlogOpen, setIsAddBlogOpen] = useState(false);
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const isInitialLoad = useRef(true);
  const notificationSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    notificationSound.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  }, []);

  const [couponFormData, setCouponFormData] = useState<Partial<Coupon>>({
    code: '',
    discountType: 'percentage',
    value: 0,
    minPurchase: 0,
    expiryDate: '',
    isActive: true
  });

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const handleApplyPromo = () => {
    setPromoError(null);
    const coupon = coupons.find(c => c.code === promoCodeInput.toUpperCase());
    
    if (!coupon) {
      setPromoError(lang === 'en' ? 'Invalid promo code' : 'অকার্যকর প্রোমো কোড');
      setAppliedCoupon(null);
      return;
    }

    if (!coupon.isActive) {
      setPromoError(lang === 'en' ? 'This promo code is inactive' : 'এই প্রোমো কোডটি বর্তমানে সচল নেই');
      setAppliedCoupon(null);
      return;
    }

    if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
      setPromoError(lang === 'en' ? `Minimum purchase of ${coupon.minPurchase} BDT required` : `ন্যূনতম ${coupon.minPurchase} টাকা কেনাকাটা প্রয়োজন`);
      setAppliedCoupon(null);
      return;
    }

    // Check expiry if needed (simple string comparison for now)
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      setPromoError(lang === 'en' ? 'This promo code has expired' : 'এই প্রোমো কোডটির মেয়াদ শেষ হয়ে গেছে');
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(coupon);
    setPromoError(null);
  };
  const [blogFormData, setBlogFormData] = useState<Partial<Blog>>({ title: '', titleBn: '', videoUrl: '' });
  const [uploading, setUploading] = useState<{image?: boolean, video?: boolean, images?: boolean, category?: boolean}>({});
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  // Checkout Form State
  const [checkoutData, setCheckoutData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string>('');
  const [lastOrderDetails, setLastOrderDetails] = useState<any>(null);

  // Admin Form State
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [telegramPassword, setTelegramPassword] = useState('');
  const [isTelegramUnlocked, setIsTelegramUnlocked] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  // Firestore Error Handling
  const handleFirestoreError = (error: any, operation: string, path: string) => {
    const errInfo = {
      error: error?.message || String(error),
      operation,
      path,
      auth: auth.currentUser ? {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email
      } : 'guest'
    };
    console.error("Firestore Error:", JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    nameBn: '',
    description: '',
    descriptionBn: '',
    price: 0,
    discountPercentage: 0,
    category: 'Vegetables',
    image: '',
    images: [],
    video: '',
    unit: 'kg',
    unitBn: 'কেজি',
    isStockOut: false,
    isBestSelling: false,
    isOffer: false
  });

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const isDefaultAdmin = currentUser.email === 'emamulhaquehridoy2004@gmail.com';
        setIsAdmin(isDefaultAdmin); // Set immediately for the owner

        // Check if user profile exists, if not create one
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
          const profile: UserProfile = {
            uid: currentUser.uid,
            email: currentUser.email || '',
            role: isDefaultAdmin ? 'admin' : 'user'
          };
          await setDoc(userDocRef, profile);
          setUserProfile(profile);
          setIsAdmin(profile.role === 'admin' || isDefaultAdmin);
        } else {
          const profile = userDoc.data() as UserProfile;
          setUserProfile(profile);
          setIsAdmin(profile.role === 'admin' || isDefaultAdmin);
        }
      } else {
        setUserProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Data Listeners
  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribeProducts = onSnapshot(q, (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
    });

    const unsubscribeBlogs = onSnapshot(query(collection(db, 'blogs'), orderBy('createdAt', 'desc')), (snapshot) => {
      const blogsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Blog));
      setBlogs(blogsData);
    });

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'site'), (doc) => {
      if (doc.exists()) {
        setSiteSettings(doc.data() as SiteSettings);
      }
    });

    const unsubscribeOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      
      if (!isInitialLoad.current) {
        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const newOrder = change.doc.data() as Order;
            if (isAdmin) {
              toast.success(lang === 'en' ? 'New Order Received!' : 'নতুন অর্ডার এসেছে!', {
                description: lang === 'en' 
                  ? `Order from ${newOrder.customerName} for ৳${newOrder.total}`
                  : `${newOrder.customerName} এর কাছ থেকে ৳${newOrder.total} টাকার অর্ডার এসেছে`,
                duration: 10000,
              });
              notificationSound.current?.play().catch(e => console.log("Audio play blocked", e));
            }
          }
        });
      }
      
      setOrders(ordersData);
      isInitialLoad.current = false;
    });

    const unsubscribeCustomers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const customersData = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setCustomers(customersData);
    });

    const unsubscribeCoupons = onSnapshot(collection(db, 'coupons'), (snapshot) => {
      const couponsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
      setCoupons(couponsData);
    });

    const unsubscribeTransactions = onSnapshot(query(collection(db, 'transactions'), orderBy('createdAt', 'desc')), (snapshot) => {
      const transactionsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(transactionsData);
    });

    const unsubscribeCategories = onSnapshot(query(collection(db, 'categories'), orderBy('createdAt', 'desc')), (snapshot) => {
      const catsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CategoryItem));
      setFeaturedCategories(catsData);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
      unsubscribeBlogs();
      unsubscribeSettings();
      unsubscribeOrders();
      unsubscribeCustomers();
      unsubscribeCoupons();
      unsubscribeTransactions();
    };
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          reviews: [],
          createdAt: serverTimestamp()
        });
      }
      setIsAddProductOpen(false);
      setEditingProduct(null);
      setFormData({
        name: '', nameBn: '', description: '', descriptionBn: '',
        price: 0, discountPercentage: 0, category: 'Vegetables',
        image: '', images: [], video: '', unit: 'kg', unitBn: 'কেজি',
        isStockOut: false, isBestSelling: false, isOffer: false
      });
    } catch (error) {
      console.error("Error saving product", error);
    }
  };

  const handleCategoryImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(lang === 'en' ? 'File too large (max 5MB)' : 'ফাইলটি খুব বড় (সর্বোচ্চ ৫এমবি)');
      return;
    }

    if (!auth.currentUser) {
      toast.error(lang === 'en' ? 'Please login to upload' : 'আপলোড করতে লগিন করুন');
      return;
    }

    const loadingToast = toast.loading(lang === 'en' ? 'Uploading image...' : 'ছবি আপলোড হচ্ছে...');
    setUploading(prev => ({ ...prev, category: true }));
    
    try {
      const storageRef = ref(storage, `categories/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(uploadResult.ref);
      
      setCategoryFormData(prev => ({ ...prev, image: url }));
      toast.dismiss(loadingToast);
      toast.success(lang === 'en' ? 'Image uploaded' : 'ছবি আপলোড হয়েছে');
    } catch (error: any) {
      console.error("Upload error", error);
      toast.dismiss(loadingToast);
      let msg = lang === 'en' ? 'Upload failed' : 'আপলোড ব্যর্থ হয়েছে';
      if (error.code === 'storage/unauthorized') {
        msg = lang === 'en' ? 'Permission denied (Storage rules)' : 'অনুমতি নেই (স্টোরেজ রুলস চেক করুন)';
      }
      toast.error(msg);
    } finally {
      setUploading(prev => ({ ...prev, category: false }));
      e.target.value = '';
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSave = {
        ...categoryFormData,
        updatedAt: serverTimestamp()
      };
      
      if (editingCategory) {
        await updateDoc(doc(db, 'categories', editingCategory.id), dataToSave);
        toast.success(lang === 'en' ? 'Category updated' : 'ক্যাটাগরি আপডেট করা হয়েছে');
      } else {
        await addDoc(collection(db, 'categories'), {
          ...dataToSave,
          createdAt: serverTimestamp()
        });
        toast.success(lang === 'en' ? 'Category added' : 'ক্যাটাগরি যুক্ত করা হয়েছে');
      }
      setIsAddCategoryOpen(false);
      setEditingCategory(null);
      setCategoryFormData({ name: '', nameBn: '', image: '', category: '', parentId: '' });
    } catch (error) {
      console.error("Error saving category", error);
      toast.error(lang === 'en' ? 'Failed to save category' : 'ক্যাটাগরি সংরক্ষণ করতে ব্যর্থ হয়েছে');
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      toast.success(lang === 'en' ? 'Category deleted' : 'ক্যাটাগরি মুছে ফেলা হয়েছে');
    } catch (error) {
      console.error("Error deleting category", error);
    }
  };
  const deleteProduct = async (id: string) => {
    try {
      toast.success(lang === 'en' ? 'Product deleted' : 'পণ্যটি মুছে ফেলা হয়েছে');
    } catch (error) {
      console.error("Error deleting product", error);
    }
  };

  const deleteOrder = async (id: string) => {
    console.log('Attempting to delete order:', id);
    try {
      await deleteDoc(doc(db, 'orders', id));
      toast.success(lang === 'en' ? 'Order deleted successfully' : 'অর্ডারটি সফলভাবে মুছে ফেলা হয়েছে');
    } catch (error) {
      console.error("Error deleting order", error);
      toast.error(lang === 'en' ? 'Failed to delete order' : 'অর্ডার মুছে ফেলতে ব্যর্থ হয়েছে');
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', id));
      toast.success(lang === 'en' ? 'Customer deleted' : 'কাস্টমার মুছে ফেলা হয়েছে');
    } catch (error) {
      console.error("Error deleting customer", error);
    }
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsAddProductOpen(true);
  };

  const seedProducts = async () => {
    const testProducts: Partial<Product>[] = [
      {
        name: 'Premium Khati Ghee (1kg)',
        nameBn: 'প্রিমিয়াম খাঁটি ঘি (১ কেজি)',
        description: '100% pure and organic homemade ghee.',
        descriptionBn: '১০০% খাঁটি এবং অর্গানিক ঘরোয়া ঘি।',
        price: 1400,
        category: 'Ghee',
        image: 'https://picsum.photos/seed/ghi1/800/600',
        images: ['https://picsum.photos/seed/ghi1/800/600'],
        unit: 'kg',
        unitBn: 'কেজি'
      },
      {
        name: 'Sundarban Natural Honey (1kg)',
        nameBn: 'সুন্দরবনের প্রাকৃতিক মধু (১ কেজি)',
        description: 'Raw and unprocessed honey from Sundarbans.',
        descriptionBn: 'সুন্দরবনের কাঁচা এবং প্রক্রিয়াজাতহীন মধু।',
        price: 1200,
        category: 'Sundarban Honey',
        image: 'https://picsum.photos/seed/honey1/800/600',
        images: ['https://picsum.photos/seed/honey1/800/600'],
        unit: 'kg',
        unitBn: 'কেজি'
      },
      {
        name: 'Black Seed Honey (500g)',
        nameBn: 'কালিজিরা ফুলের মধু (৫০০ গ্রাম)',
        description: 'Premium quality black seed flower honey.',
        descriptionBn: 'প্রিমিয়াম কোয়ালিটির কালিজিরা ফুলের মধু।',
        price: 800,
        category: 'Black Seed Honey',
        image: 'https://picsum.photos/seed/blackseed/800/600',
        images: ['https://picsum.photos/seed/blackseed/800/600'],
        unit: '500g',
        unitBn: '৫০০ গ্রাম'
      },
      {
        name: 'Premium Cashew Nuts (500g)',
        nameBn: 'প্রিমিয়াম কাজু বাদাম (৫০০ গ্রাম)',
        description: 'High-quality crunchy cashew nuts.',
        descriptionBn: 'উচ্চমানের মচমচে কাজু বাদাম।',
        price: 850,
        category: 'Nuts',
        image: 'https://picsum.photos/seed/nuts/800/600',
        images: ['https://picsum.photos/seed/nuts/800/600'],
        unit: '500g',
        unitBn: '৫০০ গ্রাম'
      },
      {
        name: 'Organic Chia Seeds (250g)',
        nameBn: 'অর্গানিক চিয়া সিডস (২৫০ গ্রাম)',
        description: 'Nutritious organic chia seeds.',
        descriptionBn: 'পুষ্টিকর অর্গানিক চিয়া সিডস।',
        price: 450,
        category: 'Seeds',
        image: 'https://picsum.photos/seed/seeds/800/600',
        images: ['https://picsum.photos/seed/seeds/800/600'],
        unit: '250g',
        unitBn: '২৫০ গ্রাম'
      },
      {
        name: 'Lichu Flower Honey (500g)',
        nameBn: 'লিচু ফুলের মধু (৫০০ গ্রাম)',
        description: 'Sweet and aromatic honey from Lichu flowers.',
        descriptionBn: 'লিচু ফুল থেকে সংগৃহীত মিষ্টি এবং সুগন্ধি মধু।',
        price: 600,
        category: 'Lichu Flower Honey',
        image: 'https://picsum.photos/seed/lichu/800/600',
        images: ['https://picsum.photos/seed/lichu/800/600'],
        unit: '500g',
        unitBn: '৫০০ গ্রাম'
      },
      {
        name: 'Sidr Honey (500g)',
        nameBn: 'সিদর মধু (৫০০ গ্রাম)',
        description: 'Premium Sidr honey known for its medicinal properties.',
        descriptionBn: 'ঔষধি গুণসম্পন্ন প্রিমিয়াম সিদর মধু।',
        price: 1500,
        category: 'Sidr Honey',
        image: 'https://picsum.photos/seed/sidr/800/600',
        images: ['https://picsum.photos/seed/sidr/800/600'],
        unit: '500g',
        unitBn: '৫০০ গ্রাম'
      },
      {
        name: 'Natural Honeycomb',
        nameBn: 'প্রাকৃতিক হানিকম্ব',
        description: 'Fresh honeycomb directly from the hive.',
        descriptionBn: 'সরাসরি মৌচাক থেকে সংগৃহীত তাজা হানিকম্ব।',
        price: 1800,
        category: 'Honeycomb',
        image: 'https://picsum.photos/seed/comb/800/600',
        images: ['https://picsum.photos/seed/comb/800/600'],
        unit: 'piece',
        unitBn: 'পিস'
      },
      {
        name: 'Organic Turmeric Powder (200g)',
        nameBn: 'অর্গানিক হলুদের গুঁড়া (২০০ গ্রাম)',
        description: 'Pure and organic turmeric powder.',
        descriptionBn: 'বিশুদ্ধ এবং অর্গানিক হলুদের গুঁড়া।',
        price: 150,
        category: 'Spices',
        image: 'https://picsum.photos/seed/turmeric/800/600',
        images: ['https://picsum.photos/seed/turmeric/800/600'],
        unit: '200g',
        unitBn: '২০০ গ্রাম'
      }
    ];

    try {
      for (const p of testProducts) {
        await addDoc(collection(db, 'products'), {
          ...p,
          reviews: [],
          createdAt: serverTimestamp()
        });
      }
      alert('Test products added successfully!');
    } catch (error) {
      console.error("Error seeding products", error);
    }
  };

  const formatImageUrl = (url: string) => {
    if (url.includes('drive.google.com')) {
      const fileId = url.match(/\/d\/(.+?)\//)?.[1] || url.match(/id=(.+?)(&|$)/)?.[1];
      if (fileId) {
        return `https://lh3.googleusercontent.com/d/${fileId}`;
      }
    }
    return url;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'images') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check file sizes (limit to 5MB for images, 20MB for video)
    for (let i = 0; i < files.length; i++) {
      const limit = type === 'video' ? 20 * 1024 * 1024 : 5 * 1024 * 1024;
      if (files[i].size > limit) {
        toast.error(`File ${files[i].name} is too large. Max size is ${type === 'video' ? '20MB' : '5MB'}.`);
        return;
      }
    }

    if (!auth.currentUser) {
      toast.error(lang === 'en' ? 'Please login to upload' : 'আপলোড করতে লগিন করুন');
      return;
    }

    setUploading(prev => ({ ...prev, [type]: true }));
    setUploadProgress(0);
    const loadingToast = toast.loading(lang === 'en' ? `Uploading ${type}...` : `${type === 'video' ? 'ভিডিও' : 'ছবি'} আপলোড হচ্ছে...`);

    try {
      const urls: string[] = [];
      const filesArray = Array.from(files);
      
      for (let i = 0; i < filesArray.length; i++) {
        const f = filesArray[i] as File;
        const storageRef = ref(storage, `products/${Date.now()}_${f.name}`);
        const result = await uploadBytes(storageRef, f);
        const url = await getDownloadURL(result.ref);
        urls.push(url);
        setUploadProgress(Math.round(((i + 1) / filesArray.length) * 100));
      }

      if (type === 'images') {
        setFormData(prev => ({ 
          ...prev, 
          images: [...(prev.images || []), ...urls],
          image: prev.image || urls[0]
        }));
      } else {
        setFormData(prev => ({ ...prev, [type]: urls[0] }));
      }
      toast.dismiss(loadingToast);
      toast.success(lang === 'en' ? 'Upload complete' : 'আপলোড সম্পন্ন হয়েছে');
    } catch (error: any) {
      console.error(`Error uploading ${type}:`, error);
      toast.dismiss(loadingToast);
      let msg = `Failed to upload ${type}.`;
      if (error.code === 'storage/unauthorized') {
        msg += " Permission denied. Please check Storage rules.";
      } else {
        msg += " " + (error.message || "Unknown error");
      }
      toast.error(msg);
    } finally {
      setUploading(prev => ({ ...prev, [type]: false }));
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => {
      const newImages = [...(prev.images || [])];
      newImages.splice(index, 1);
      return {
        ...prev,
        images: newImages,
        image: prev.image === prev.images?.[index] ? (newImages[0] || '') : prev.image
      };
    });
  };

  // Connection Test
  useEffect(() => {
    const testConnection = async () => {
      try {
        const { getDocFromServer } = await import('firebase/firestore');
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();
  }, []);

  // Translations
  const t = {
    shopName: lang === 'en' ? 'Sufrion Shop' : 'সুফ্রিওন শপ',
    searchPlaceholder: lang === 'en' ? 'Search groceries...' : 'মুদি পণ্য খুঁজুন...',
    allCategories: lang === 'en' ? 'All Categories' : 'সব ক্যাটাগরি',
    addToCart: lang === 'en' ? 'Add to Cart' : 'কার্টে যোগ করুন',
    orderNow: lang === 'en' ? 'Order Now' : 'অর্ডার করুন',
    cart: lang === 'en' ? 'Shopping Cart' : 'শপিং কার্ট',
    emptyCart: lang === 'en' ? 'Your cart is empty' : 'আপনার কার্ট খালি',
    checkout: lang === 'en' ? 'Checkout' : 'চেকআউট',
    allProduct: lang === 'en' ? 'All Product' : 'সব পণ্য',
    total: lang === 'en' ? 'Total' : 'মোট',
    subtotal: lang === 'en' ? 'Subtotal' : 'উপ-মোট',
    deliveryFee: lang === 'en' ? 'Delivery Fee' : 'ডেলিভারি চার্জ',
    bdt: lang === 'en' ? 'BDT' : 'টাকা',
    reviews: lang === 'en' ? 'Reviews' : 'রিভিউ',
    description: lang === 'en' ? 'Description' : 'বর্ণনা',
    contactInfo: lang === 'en' ? 'Contact Information' : 'যোগাযোগের তথ্য',
    address: lang === 'en' ? 'Dhaka, Bangladesh' : 'ঢাকা, বাংলাদেশ',
    phone: lang === 'en' ? '+880 1234 567890' : '+৮৮০ ১২৩৪ ৫৬৭৮৯০',
    email: lang === 'en' ? 'support@sufrionshop.com' : 'support@sufrionshop.com',
    orderConfirmation: lang === 'en' ? 'Order Confirmation' : 'অর্ডার নিশ্চিতকরণ',
    thankYou: lang === 'en' ? 'Thank you for your order!' : 'আপনার অর্ডারের জন্য ধন্যবাদ!',
    orderId: lang === 'en' ? 'Order ID' : 'অর্ডার আইডি',
    trackingInfo: lang === 'en' ? 'Tracking Information' : 'ট্র্যাকিং তথ্য',
    deliveryLocation: lang === 'en' ? 'Delivery Location' : 'ডেলিভারি লোকেশন',
    outForDelivery: lang === 'en' ? 'Pending' : 'পেন্ডিং',
    estimatedTime: lang === 'en' ? 'Estimated Time: 2-3 days' : 'আনুমানিক সময়: ২-৩ দিন',
    backToHome: lang === 'en' ? 'Back to Home' : 'হোমে ফিরে যান',
    fullName: lang === 'en' ? 'Full Name' : 'পুরো নাম',
    mobileNumber: lang === 'en' ? 'Mobile Number' : 'মোবাইল নম্বর',
    shippingAddress: lang === 'en' ? 'Shipping Address' : 'শিপিং ঠিকানা',
    orderNotes: lang === 'en' ? 'Order Notes (Optional)' : 'অর্ডার নোট (ঐচ্ছিক)',
    placeOrder: lang === 'en' ? 'Place Order' : 'অর্ডার সম্পন্ন করুন',
    invalidPhone: lang === 'en' ? 'Invalid phone number. Must be 11 digits or 14 digits with country code.' : 'অকার্যকর ফোন নম্বর। ১১ ডিজিট অথবা কান্ট্রি কোডসহ ১৪ ডিজিট হতে হবে।',
    orderConfirmedMsg: lang === 'en' ? 'Your order has been confirmed.' : 'আপনার অর্ডার টি কনফার্ম করা হয়েছে।',
    representativeCallMsg: lang === 'en' ? 'Soon one of our representatives will call you to re-confirm your product and delivery information.' : 'শীঘ্রই আমাদের একজন প্রতিনিধি আপনাকে কল দিয়ে আপনার প্রোডাক্ট এবং ডেলিভারী তথ্য পুনরায় নিশ্চিত করবেন।',
    thanks: lang === 'en' ? 'Thank you.' : 'ধন্যবাদ।',
    downloadInvoice: lang === 'en' ? 'Download Invoice' : 'ইনভয়েস ডাউনলোড করুন',
    stockOut: lang === 'en' ? 'Stock Out' : 'স্টক আউট',
  };

  const getDiscountedPrice = (price: number, discount?: number) => {
    if (!discount) return price;
    return Math.round(price - (price * discount / 100));
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = (lang === 'en' ? p.name : p.nameBn).toLowerCase().includes(searchQuery.toLowerCase());
      
      const isSelectedDirectly = selectedCategory === 'All' || p.category === selectedCategory;
      const isSubOfSelected = navData.find(n => n.category === selectedCategory)?.subItems?.some(s => s.category === p.category);
      
      return matchesSearch && (isSelectedDirectly || isSubOfSelected);
    });
  }, [searchQuery, selectedCategory, lang, products, navData]);

  const cartTotal = cart.reduce((sum, item) => sum + getDiscountedPrice(item.price, item.discountPercentage) * item.quantity, 0);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === 'percentage') {
      return Math.round((cartTotal * appliedCoupon.value) / 100);
    }
    return appliedCoupon.value;
  }, [appliedCoupon, cartTotal]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleOrderNow = (product: Product) => {
    addToCart(product);
    setIsCartOpen(true);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setView('checkout');
  };

  const escapeHtml = (unsafe: string) => {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const sendTelegramNotification = async (order: any) => {
    try {
      const itemsList = order.items.map((item: any) => 
        `• ${escapeHtml(lang === 'en' ? item.name : item.nameBn)} x${item.quantity} - ৳${getDiscountedPrice(item.price, item.discountPercentage) * item.quantity}`
      ).join('\n');

      const message = `
<b>🔔 NEW ORDER RECEIVED</b>
━━━━━━━━━━━━━━━━━━━━
<b>🆔 Order ID:</b> <code>${order.id}</code>
<b>👤 Customer:</b> ${escapeHtml(order.customerName)}
<b>📞 Phone:</b> <code>${escapeHtml(order.phone)}</code>
<b>📍 Address:</b> ${escapeHtml(order.address)}
<b>📝 Note:</b> <i>${escapeHtml(order.notes || 'No notes provided')}</i>

<b>📦 Products:</b>
${itemsList}

<b>💰 Financials:</b>
├ Subtotal: ৳${order.subtotal}
├ Discount: -৳${order.discount}
└ Delivery: ৳100
━━━━━━━━━━━━━━━━━━━━
<b>💵 TOTAL: ৳${order.total}</b>
━━━━━━━━━━━━━━━━━━━━
<i>Please confirm or reject this order below:</i>
      `;

      const response = await fetch('/api/send-telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, orderId: order.id })
      });

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(lang === 'en' ? 'Telegram Notification Failed' : 'টেলিগ্রাম নোটিফিকেশন পাঠানো যায়নি', {
          description: `${errorData.details || errorData.error}${errorData.errorCode ? ` (Code: ${errorData.errorCode})` : ''}`,
          duration: 8000
        });
      }
    } catch (error) {
      console.error('Failed to send Telegram notification:', error);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Phone validation
    const phone = checkoutData.phone.trim();
    const is11Digit = /^\d{11}$/.test(phone);
    const is14Digit = /^\+880\d{10}$|^\d{14}$/.test(phone);

    if (!is11Digit && !is14Digit) {
      setPhoneError(t.invalidPhone);
      return;
    }
    
    setPhoneError(null);
    setIsPlacingOrder(true);
    const orderId = `SUF-${Math.floor(100000 + Math.random() * 900000)}`;
    
    try {
      const orderData: any = {
        id: orderId,
        userId: user?.uid || 'guest',
        customerName: checkoutData.name,
        phone: checkoutData.phone,
        address: checkoutData.address,
        items: cart,
        total: cartTotal - discountAmount + 100,
        subtotal: cartTotal,
        discount: discountAmount,
        couponCode: appliedCoupon?.code || null,
        status: 'pending',
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'pending',
        createdAt: serverTimestamp(),
        notes: checkoutData.notes
      };

      await setDoc(doc(db, 'orders', orderId), orderData);
      
      // Send Telegram Notification
      sendTelegramNotification(orderData);
      
      setLastOrderId(orderId);
      setLastOrderDetails(orderData);
      setCart([]); // Clear cart after order
      setAppliedCoupon(null);
      setPromoCodeInput('');
      setView('confirmation');
    } catch (error) {
      handleFirestoreError(error, 'CREATE', 'orders');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const generateInvoice = () => {
    if (!lastOrderDetails) {
      toast.error('Order details not found');
      return;
    }

    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(22, 163, 74); // Primary color
    doc.text('Sufrion Shop', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Premium Organic Groceries', 105, 28, { align: 'center' });
    
    doc.setDrawColor(200);
    doc.line(20, 35, 190, 35);
    
    // Order Info
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Invoice Number: ${lastOrderDetails.id}`, 20, 45);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 52);
    
    // Customer Info
    doc.text('Bill To:', 20, 65);
    doc.setFontSize(10);
    doc.text(`Name: ${lastOrderDetails.customerName}`, 20, 72);
    doc.text(`Phone: ${lastOrderDetails.phone}`, 20, 79);
    doc.text(`Address: ${lastOrderDetails.address}`, 20, 86);
    
    // Table
    const tableData = lastOrderDetails.items.map((item: any) => [
      lang === 'en' ? item.name : item.nameBn,
      `${getDiscountedPrice(item.price, item.discountPercentage)} ${t.bdt}`,
      item.quantity,
      `${getDiscountedPrice(item.price, item.discountPercentage) * item.quantity} ${t.bdt}`
    ]);
    
    (doc as any).autoTable({
      startY: 95,
      head: [['Product', 'Price', 'Qty', 'Total']],
      body: tableData,
      headStyles: { fillColor: [22, 163, 74] },
      margin: { left: 20, right: 20 }
    });
    
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    
    doc.setFontSize(12);
    doc.text(`Subtotal: ${lastOrderDetails.subtotal} ${t.bdt}`, 140, finalY);
    if (lastOrderDetails.discount > 0) {
      doc.text(`Discount: -${lastOrderDetails.discount} ${t.bdt}`, 140, finalY + 7);
      doc.text(`Delivery Fee: 100 ${t.bdt}`, 140, finalY + 14);
      doc.setFontSize(14);
      doc.setTextColor(22, 163, 74);
      doc.text(`Total: ${lastOrderDetails.total} ${t.bdt}`, 140, finalY + 23);
    } else {
      doc.text(`Delivery Fee: 100 ${t.bdt}`, 140, finalY + 7);
      doc.setFontSize(14);
      doc.setTextColor(22, 163, 74);
      doc.text(`Total: ${lastOrderDetails.total} ${t.bdt}`, 140, finalY + 16);
    }
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Thank you for shopping with Sufrion Shop!', 105, finalY + 35, { align: 'center' });
    
    doc.save(`Invoice-${lastOrderDetails.id}.pdf`);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans bg-background noise-bg selection:bg-primary/20 selection:text-primary overflow-x-hidden`}>
      <Toaster position="top-right" richColors closeButton />
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-secondary/10 rounded-full blur-[100px]" />
      </div>

      {/* Premium Unified Sliding Showcase */}
      <div className="bg-white text-slate-800 overflow-hidden py-2 select-none relative h-10 sm:h-12 flex items-center border-b border-slate-100 group">
        <div className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-white to-transparent z-20 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-white to-transparent z-20 pointer-events-none" />
        
        <motion.div 
          animate={{ x: [0, -2500] }}
          transition={{ 
            duration: 50,
            repeat: Infinity,
            ease: "linear"
          }}
          className="flex whitespace-nowrap items-center gap-12 sm:gap-20"
        >
          {[...Array(8)].map((_, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-3 text-amber-600 shrink-0">
                <Leaf className="w-3 h-3 fill-amber-600" />
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">১০০% অর্গানিক সার্টিফাইড</span>
              </div>
              
              <div className="flex items-center gap-3 text-emerald-600 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[10px] sm:text-[11px] font-bold">প্রকৃতির শুদ্ধতা আপনার দোরগোড়ায়</span>
              </div>

              {/* Seamless Offer Products Integration */}
              <div className="flex items-center gap-8 px-4">
                {products.filter(p => p.isOffer).slice(0, 3).map((product) => (
                  <div 
                    key={`${i}-${product.id}`}
                    className="flex items-center gap-2 cursor-pointer hover:text-primary transition-all group/item shrink-0"
                    onClick={() => {
                      setSelectedProduct(product);
                      setActiveImage(product.image);
                      setDetailQuantity(1);
                    }}
                  >
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-slate-50 rounded-lg p-1 flex items-center justify-center border border-slate-100 group-hover/item:border-primary/30 group-hover/item:shadow-sm transition-all text-xs">
                      <img src={product.image} alt={product.name} className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] sm:text-[10px] font-bold leading-none mb-0.5">
                        {lang === 'en' ? product.name : product.nameBn}
                      </span>
                      <div className="flex items-center gap-1.5 leading-none">
                        <span className="text-primary font-black text-[10px] sm:text-xs">৳{getDiscountedPrice(product.price, product.discountPercentage)}</span>
                        <div className="bg-rose-500 text-white text-[7px] sm:text-[8px] px-1 rounded-sm font-bold uppercase">OFFER</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 text-sky-600 shrink-0">
                <Star className="w-3 h-3 fill-sky-600" />
                <span className="text-[10px] sm:text-[11px] font-bold">সেরা মানের অর্গানিক পণ্য</span>
              </div>
            </React.Fragment>
          ))}
        </motion.div>
      </div>

      {/* Top Bar */}
      <div className="bg-primary text-white py-2 px-4 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {t.phone}</span>
            <span className="hidden sm:flex items-center gap-1"><Mail className="w-3 h-3" /> {t.email}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">{lang === 'en' ? siteSettings.topOffer : siteSettings.topOfferBn}</span>
            <div className="flex gap-2">
              <Facebook className="w-4 h-4 cursor-pointer hover:text-secondary transition-colors" />
              <Instagram className="w-4 h-4 cursor-pointer hover:text-secondary transition-colors" />
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('home')}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-bold text-xl sm:text-2xl shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
              S
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-none">{t.shopName}</h1>
              <span className="text-[10px] text-primary font-bold tracking-widest uppercase mt-1">{lang === 'en' ? 'Organic & Pure' : 'অর্গানিক ও পিওর'}</span>
            </div>
          </div>

          <div className="flex-1 max-w-xl relative hidden md:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input 
              id="search-input"
              placeholder={t.searchPlaceholder} 
              className="pl-12 h-12 bg-slate-50 border-slate-200 rounded-full focus-visible:ring-primary focus-visible:bg-white transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden flex-1 max-w-[150px] sm:max-w-xs relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input 
              id="mobile-search-input"
              placeholder={t.searchPlaceholder} 
              className="pl-9 h-10 bg-slate-50 border-slate-200 rounded-xl text-xs focus-visible:ring-primary focus-visible:bg-white transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 mr-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                className="font-bangla font-bold text-slate-600 hover:text-primary"
              >
                {lang === 'en' ? 'বাংলা' : 'EN'}
              </Button>
            </div>

            {isAdmin && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setView(view === 'admin' ? 'home' : 'admin')}
                className="text-slate-600 hover:text-primary"
              >
                <Settings className="w-5 h-5" />
              </Button>
            )}

            <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

            {user ? (
              <Button variant="ghost" size="icon" onClick={logout} className="text-slate-600 hover:text-red-500">
                <LogOut className="w-5 h-5" />
              </Button>
            ) : (
              <Button variant="ghost" size="icon" onClick={login} className="text-slate-600 hover:text-primary">
                <LogIn className="w-5 h-5" />
              </Button>
            )}

            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button variant="default" className="bg-primary hover:bg-primary/90 text-white rounded-full px-4 gap-2 shadow-lg shadow-primary/20">
                  <ShoppingCart className="w-5 h-5" />
                  <span className="font-bold hidden sm:inline">{cartTotal} {t.bdt}</span>
                  {cartCount > 0 && (
                    <Badge className="bg-secondary text-secondary-foreground border-none font-bold">
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    {t.cart}
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto py-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                      <ShoppingCart className="w-16 h-16 opacity-20" />
                      <p>{t.emptyCart}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-4 items-center">
                          <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{lang === 'en' ? item.name : item.nameBn}</h4>
                            <p className="text-primary font-bold text-sm">
                              {getDiscountedPrice(item.price, item.discountPercentage)} {t.bdt} / {lang === 'en' ? item.unit : item.unitBn}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}>
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-4 text-center text-sm font-medium">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}>
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500" onClick={() => removeFromCart(item.id)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {cart.length > 0 && (
                  <SheetFooter className="border-t pt-4 flex-col gap-4">
                    <div className="flex justify-between items-center w-full">
                      <span className="text-slate-500">{t.subtotal}</span>
                      <span className="text-xl font-bold">{cartTotal} {t.bdt}</span>
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg" onClick={handleCheckout}>
                      {t.checkout}
                    </Button>
                  </SheetFooter>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Category Navigation Bar */}
        <div className="bg-[#0a0f1c] text-white hidden md:block border-t border-white/5 relative z-50">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-6 sm:gap-12 h-10 sm:h-12">
            {navData.map((item) => (
              <div 
                key={item.label} 
                className="relative h-full flex items-center group"
                onMouseEnter={() => item.subItems && setActiveDropdown(item.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                  <button 
                    className={`flex items-center gap-2 text-[11px] sm:text-[13px] font-bold uppercase tracking-wider transition-all h-full px-1 sm:px-3 relative whitespace-nowrap ${selectedCategory === item.category || item.subItems?.some(s => s.category === selectedCategory) ? 'text-yellow-400' : 'text-white/70 hover:text-white'}`}
                    onClick={() => {
                      if (item.category) setSelectedCategory(item.category);
                    }}
                  >
                    {item.label}
                    {item.subItems && item.subItems.length > 0 && <ChevronDown className={`w-3.5 h-3.5 opacity-40 transition-transform duration-300 ${activeDropdown === item.label ? 'rotate-180' : ''}`} />}
                    {(selectedCategory === item.category || item.subItems?.some(s => s.category === selectedCategory)) && (
                      <motion.div layoutId="nav-active" className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-400 rounded-t-full shadow-[0_-2px_10px_rgba(250,204,21,0.5)]" />
                    )}
                  </button>

                {item.subItems && activeDropdown === item.label && (
                  <>
                    {/* Invisible bridge to prevent dropdown from closing when moving mouse */}
                    <div className="absolute top-full left-0 w-full h-2 z-[99]" />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="absolute top-full left-0 mt-1 py-2 bg-white border border-slate-100 shadow-[0_30px_60px_rgba(0,0,0,0.18)] rounded-xl min-w-[220px] z-[100] overflow-hidden"
                    >
                      {item.subItems.map((sub) => (
                        <button
                          key={sub.label}
                          className={`w-full text-left px-5 py-3 text-[13px] font-bold transition-all flex items-center justify-between group/sub ${selectedCategory === sub.category ? 'text-primary bg-primary/5' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(sub.category);
                            setActiveDropdown(null);
                          }}
                        >
                          {sub.label}
                          <ChevronRight className={`w-3.5 h-3.5 transition-all ${selectedCategory === sub.category ? 'opacity-100 translate-x-1' : 'opacity-0 group-hover/sub:opacity-100 group-hover/sub:translate-x-1'}`} />
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto px-4 py-8"
            >
              {/* Hero Banner */}
              <div className="relative rounded-[2.5rem] overflow-hidden mb-16 h-[400px] sm:h-[550px] shadow-2xl shadow-primary/10 group">
                <img 
                  src="https://picsum.photos/seed/organic-farm/1200/800" 
                  alt="Banner" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2s]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center px-8 sm:px-24 text-white">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Badge className="w-fit mb-8 bg-secondary text-secondary-foreground border-none font-black px-6 py-2 text-xs sm:text-sm uppercase tracking-widest rounded-full shadow-lg shadow-secondary/20">
                      {lang === 'en' ? '100% Organic Certified' : '১০০% অর্গানিক সার্টিফাইড'}
                    </Badge>
                    <h2 className="text-4xl sm:text-8xl font-black mb-8 max-w-3xl leading-[1] tracking-tighter">
                      {lang === 'en' ? 'Pure Nature at Your Doorstep' : 'প্রকৃতির শুদ্ধতা আপনার দোরগোড়ায়'}
                    </h2>
                    <p className="text-lg sm:text-2xl text-slate-200 mb-10 max-w-xl font-medium leading-relaxed opacity-90">
                      {lang === 'en' ? 'Experience the finest selection of organic honey, ghi, and daily essentials.' : 'সেরা মানের অর্গানিক মধু, ঘি এবং নিত্যপ্রয়োজনীয় পণ্যের অভিজ্ঞতা নিন।'}
                    </p>
                    <Button className="w-fit bg-secondary hover:bg-secondary/90 text-secondary-foreground font-black h-16 px-12 rounded-2xl text-xl shadow-2xl shadow-secondary/30 transition-all hover:scale-105 active:scale-95">
                      {lang === 'en' ? 'Shop Now' : 'এখনই কিনুন'}
                    </Button>
                  </motion.div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 mb-20">
                {[
                  { icon: <CheckCircle2 className="w-10 h-10" />, title: lang === 'en' ? '100% Pure' : '১০০% খাঁটি', desc: lang === 'en' ? 'Quality Guaranteed' : 'গুণমান নিশ্চিত' },
                  { icon: <Truck className="w-10 h-10" />, title: lang === 'en' ? 'Fast Delivery' : 'দ্রুত ডেলিভারি', desc: lang === 'en' ? 'Across Bangladesh' : 'সারা বাংলাদেশে' },
                  { icon: <Tag className="w-10 h-10" />, title: lang === 'en' ? 'Best Prices' : 'সেরা দাম', desc: lang === 'en' ? 'Direct from Source' : 'সরাসরি উৎস থেকে' },
                  { icon: <Phone className="w-10 h-10" />, title: lang === 'en' ? '24/7 Support' : '২৪/৭ সাপোর্ট', desc: lang === 'en' ? 'Always here for you' : 'সব সময় আপনার পাশে' },
                ].map((badge, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ y: -8 }}
                    className="flex flex-col items-center text-center p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300"
                  >
                    <div className="text-primary mb-6 p-4 bg-primary/5 rounded-2xl">{badge.icon}</div>
                    <h4 className="font-black text-slate-900 text-lg mb-2">{badge.title}</h4>
                    <p className="text-sm text-slate-500 font-medium">{badge.desc}</p>
                  </motion.div>
                ))}
              </div>

              {/* Featured Categories - Updated Style */}
              <div className="mb-20">
                <div className="text-center mb-12">
                  <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-2">
                    {lang === 'en' ? 'Our Collections' : 'আমাদের কালেকশন'}
                  </h2>
                  <div className="w-24 h-1.5 bg-primary rounded-full mx-auto" />
                </div>

                <div className="relative group/slider px-2 sm:px-12">
                  <Button 
                    variant="default" 
                    size="icon" 
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 rounded-full h-8 w-8 sm:h-14 sm:w-14 bg-white/90 text-slate-900 border border-slate-100 hover:bg-primary hover:text-white transition-all shadow-xl flex"
                    onClick={() => {
                      const el = document.getElementById('category-slider');
                      if (el) el.scrollBy({ left: -280, behavior: 'smooth' });
                    }}
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-8 sm:h-8" />
                  </Button>
                  
                  <Button 
                    variant="default" 
                    size="icon" 
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 rounded-full h-8 w-8 sm:h-14 sm:w-14 bg-white/90 text-slate-900 border border-slate-100 hover:bg-primary hover:text-white transition-all shadow-xl flex"
                    onClick={() => {
                      const el = document.getElementById('category-slider');
                      if (el) el.scrollBy({ left: 280, behavior: 'smooth' });
                    }}
                  >
                    <ChevronRight className="w-5 h-5 sm:w-8 sm:h-8" />
                  </Button>
                
                  <div 
                    id="category-slider"
                    className="flex gap-6 sm:gap-12 overflow-x-auto pb-4 no-scrollbar scroll-smooth items-center sm:justify-center"
                  >
                    <div 
                      className="flex flex-col items-center gap-4 shrink-0 group cursor-pointer"
                      onClick={() => setSelectedCategory('All')}
                    >
                      <div className={`w-28 h-28 sm:w-44 sm:h-44 rounded-[2.5rem] flex items-center justify-center transition-all duration-500 border-2 ${selectedCategory === 'All' ? 'border-primary bg-primary/5 shadow-2xl shadow-primary/20 scale-105' : 'bg-white border-slate-50 hover:border-primary/30 hover:shadow-2xl hover:-translate-y-2'}`}>
                        <div className="w-16 h-16 sm:w-28 sm:h-28 bg-slate-50 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                          <Filter className="w-8 h-8 sm:w-16 sm:h-16 text-primary opacity-40" />
                        </div>
                      </div>
                      <span className={`font-black text-sm sm:text-lg tracking-tight transition-colors ${selectedCategory === 'All' ? 'text-primary' : 'text-slate-600 group-hover:text-primary'}`}>
                        {t.allCategories}
                      </span>
                    </div>

                  {featuredCategories.length > 0 ? featuredCategories.filter(c => !c.parentId).map((cat) => (
                    <div 
                      key={cat.id}
                      className="flex flex-col items-center gap-4 shrink-0 group cursor-pointer"
                      onClick={() => setSelectedCategory(cat.category as any)}
                    >
                      <div className={`w-28 h-28 sm:w-44 sm:h-44 rounded-[2.5rem] flex items-center justify-center transition-all duration-500 border-2 ${selectedCategory === cat.category ? 'border-primary bg-primary/5 shadow-2xl shadow-primary/20 scale-105' : 'bg-white border-slate-50 hover:border-primary/30 hover:shadow-2xl hover:-translate-y-2'}`}>
                        <div className="w-16 h-16 sm:w-28 sm:h-28 bg-white rounded-3xl flex items-center justify-center p-4 group-hover:scale-110 transition-transform duration-500">
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                        </div>
                      </div>
                      <span className={`font-black text-sm sm:text-lg tracking-tight transition-colors ${selectedCategory === cat.category ? 'text-primary' : 'text-slate-600 group-hover:text-primary'}`}>
                        {lang === 'en' ? cat.name : cat.nameBn}
                      </span>
                    </div>
                  )) : CATEGORY_ITEMS.map((cat) => (
                    <div 
                      key={cat.name}
                      className="flex flex-col items-center gap-4 shrink-0 group cursor-pointer"
                      onClick={() => setSelectedCategory(cat.category as any)}
                    >
                      <div className={`w-28 h-28 sm:w-44 sm:h-44 rounded-[2.5rem] flex items-center justify-center transition-all duration-500 border-2 ${selectedCategory === cat.category ? 'border-primary bg-primary/5 shadow-2xl shadow-primary/20 scale-105' : 'bg-white border-slate-50 hover:border-primary/30 hover:shadow-2xl hover:-translate-y-2'}`}>
                        <div className="w-16 h-16 sm:w-28 sm:h-28 bg-white rounded-3xl flex items-center justify-center p-4 group-hover:scale-110 transition-transform duration-500">
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                        </div>
                      </div>
                      <span className={`font-black text-sm sm:text-lg tracking-tight transition-colors ${selectedCategory === cat.category ? 'text-primary' : 'text-slate-600 group-hover:text-primary'}`}>
                        {lang === 'en' ? cat.name : cat.nameBn}
                      </span>
                    </div>
                  ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div className="space-y-2">
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                    {lang === 'en' ? 'Our Collections' : 'আমাদের কালেকশন'}
                  </h2>
                  <p className="text-slate-500 font-medium">
                    {lang === 'en' ? 'Premium products selected for you' : 'আপনার জন্য সেরা পণ্যগুলো নির্বাচন করা হয়েছে'}
                  </p>
                </div>
                <div className="hidden md:flex items-center gap-3">
                  <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="User" />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-600">
                    {lang === 'en' ? '5k+ Happy Customers' : '৫০০০+ খুশি কাস্টমার'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard 
                    key={product.id}
                    product={product}
                    lang={lang}
                    setSelectedProduct={setSelectedProduct}
                    setActiveImage={setActiveImage}
                    setDetailQuantity={setDetailQuantity}
                    setActiveTab={setActiveTab}
                    addToCart={addToCart}
                    getDiscountedPrice={getDiscountedPrice}
                    t={t}
                  />
                ))}
              </div>

              {/* Video Blogs Section */}
              {blogs.length > 0 && (
                <div className="mt-24">
                  <div className="flex items-center justify-between mb-12">
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900 mb-2">
                        {lang === 'en' ? 'Video Blogs' : 'ভিডিও ব্লগ'}
                      </h2>
                      <p className="text-slate-500">
                        {lang === 'en' ? 'Learn more about our products and organic lifestyle' : 'আমাদের পণ্য এবং অর্গানিক জীবনধারা সম্পর্কে আরও জানুন'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {blogs.map((blog) => (
                      <motion.div 
                        key={blog.id}
                        whileHover={{ y: -5 }}
                        className="bg-white rounded-[2rem] overflow-hidden shadow-lg border border-slate-100 group"
                      >
                        <div className="aspect-video relative overflow-hidden">
                          <video 
                            src={blog.videoUrl} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            controls
                          />
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-slate-900 line-clamp-2">
                            {lang === 'en' ? blog.title : blog.titleBn}
                          </h3>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {view === 'checkout' && (
            <motion.div 
              key="checkout"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto px-4 py-12"
            >
              <Button variant="ghost" className="mb-8" onClick={() => setView('home')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.backToHome}
              </Button>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <h2 className="text-3xl font-bold">{t.checkout}</h2>
                  <form onSubmit={handlePlaceOrder} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t.fullName}</Label>
                      <Input 
                        id="name" 
                        required 
                        placeholder={lang === 'en' ? 'Your Name' : 'আপনার নাম'} 
                        value={checkoutData.name}
                        onChange={(e) => setCheckoutData({...checkoutData, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t.mobileNumber}</Label>
                      <Input 
                        id="phone" 
                        required 
                        placeholder="017XXXXXXXX" 
                        value={checkoutData.phone}
                        onChange={(e) => {
                          setCheckoutData({...checkoutData, phone: e.target.value});
                          if (phoneError) setPhoneError(null);
                        }}
                        className={phoneError ? 'border-red-500 focus-visible:ring-red-500' : ''}
                      />
                      {phoneError && <p className="text-xs text-red-500 mt-1">{phoneError}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">{t.shippingAddress}</Label>
                      <Input 
                        id="address" 
                        required 
                        placeholder={lang === 'en' ? 'House, Road, Area' : 'বাসা, রোড, এলাকা'} 
                        value={checkoutData.address}
                        onChange={(e) => setCheckoutData({...checkoutData, address: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">{t.orderNotes}</Label>
                      <textarea 
                        id="notes"
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder={lang === 'en' ? 'Special instructions for delivery...' : 'ডেলিভারির জন্য বিশেষ নির্দেশনা...'}
                        value={checkoutData.notes}
                        onChange={(e) => setCheckoutData({...checkoutData, notes: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{lang === 'en' ? 'Payment Method' : 'পেমেন্ট পদ্ধতি'}</Label>
                      <Select defaultValue="cod">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cod">{lang === 'en' ? 'Cash on Delivery' : 'ক্যাশ অন ডেলিভারি'}</SelectItem>
                          <SelectItem value="bkash">bKash</SelectItem>
                          <SelectItem value="nagad">Nagad</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={isPlacingOrder}
                      className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg"
                    >
                      {isPlacingOrder ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          {lang === 'en' ? 'Placing Order...' : 'অর্ডার সম্পন্ন হচ্ছে...'}
                        </div>
                      ) : t.placeOrder}
                    </Button>
                  </form>
                </div>

                <div className="bg-slate-100 p-6 rounded-2xl h-fit">
                  <h3 className="text-xl font-bold mb-4">{lang === 'en' ? 'Order Summary' : 'অর্ডার সারসংক্ষেপ'}</h3>
                  <div className="space-y-4 mb-6">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{lang === 'en' ? item.name : item.nameBn} x {item.quantity}</span>
                        <span>{getDiscountedPrice(item.price, item.discountPercentage) * item.quantity} {t.bdt}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mb-6">
                    <Label className="text-xs mb-2 block">{lang === 'en' ? 'Promo Code' : 'প্রোমো কোড'}</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder={lang === 'en' ? 'Enter code' : 'কোড লিখুন'} 
                        value={promoCodeInput}
                        onChange={(e) => setPromoCodeInput(e.target.value)}
                        className="h-10"
                      />
                      <Button 
                        type="button" 
                        variant="secondary" 
                        onClick={handleApplyPromo}
                        className="h-10"
                      >
                        {lang === 'en' ? 'Apply' : 'প্রয়োগ করুন'}
                      </Button>
                    </div>
                    {promoError && <p className="text-xs text-red-500 mt-1">{promoError}</p>}
                    {appliedCoupon && (
                      <div className="flex items-center justify-between mt-2 bg-green-50 p-2 rounded-lg border border-green-100">
                        <span className="text-xs text-green-700 font-bold">
                          {appliedCoupon.code} {lang === 'en' ? 'Applied' : 'প্রযুক্ত হয়েছে'}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setAppliedCoupon(null)}
                          className="h-6 w-6 p-0 text-green-700 hover:bg-green-100"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <Separator className="mb-6" />
                  <div className="space-y-2">
                    <div className="flex justify-between text-slate-500">
                      <span>{t.subtotal}</span>
                      <span>{cartTotal} {t.bdt}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between text-green-600">
                        <span>{lang === 'en' ? 'Discount' : 'ডিসকাউন্ট'} ({appliedCoupon.code})</span>
                        <span>-{discountAmount} {t.bdt}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500">
                      <span>{t.deliveryFee}</span>
                      <span>100 {t.bdt}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold pt-4">
                      <span>{t.total}</span>
                      <span>{cartTotal - discountAmount + 100} {t.bdt}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'admin' && isAdmin && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full px-4 sm:px-10 py-8"
            >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold flex items-center gap-2">
          <Settings className="w-8 h-8 text-primary" />
          Admin Dashboard
          <a 
            href="/api/telegram-debug" 
            target="_blank" 
            className="ml-4 text-xs text-blue-600 hover:underline flex items-center gap-1 font-normal bg-blue-50 px-2 py-1 rounded-md border border-blue-200"
          >
            <ShieldCheck className="w-3 h-3" />
            {lang === 'en' ? 'Fix Telegram Notification Issues' : 'টেলিগ্রাম নোটিফিকেশন সমস্যা সমাধান করুন'}
          </a>
          <a 
            href="/api/telegram-set-webhook" 
            target="_blank" 
            className="ml-2 text-xs text-green-600 hover:underline flex items-center gap-1 font-normal bg-green-50 px-2 py-1 rounded-md border border-blue-200"
          >
            <RefreshCcw className="w-3 h-3" />
            {lang === 'en' ? 'Sync Telegram Buttons' : 'টেলিগ্রাম বাটন সিঙ্ক করুন'}
          </a>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={async () => {
              try {
                const res = await fetch('/api/send-telegram', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ message: '<b>🔔 Test Connection</b>\nYour Telegram integration is working correctly!', orderId: 'TEST-123' })
                });
                if (res.ok) toast.success('Test message sent!');
                else {
                  const err = await res.json();
                  toast.error('Test failed: ' + (err.details || err.error));
                }
              } catch (e) {
                toast.error('Connection error');
              }
            }}
            className="ml-2 text-[10px] h-7 px-2"
          >
            Test Bot
          </Button>
        </h2>
        <div className="flex items-center gap-4 relative">
          <Button 
            variant="outline" 
            onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
            className="rounded-xl flex items-center gap-2 px-4 py-6 border-2 hover:border-primary transition-all"
          >
            {isAdminMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span className="font-bold">{lang === 'en' ? 'Admin Menu' : 'অ্যাডমিন মেনু'}</span>
          </Button>

          {isAdminMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-16 right-0 z-50 bg-white border shadow-2xl rounded-2xl p-4 min-w-[240px] grid gap-2"
            >
              {[
                { id: 'products', label: lang === 'en' ? 'Products' : 'প্রোডাক্টস', icon: Tag },
                { id: 'categories', label: lang === 'en' ? 'Categories' : 'ক্যাটাগরি', icon: LayoutGrid },
                { id: 'orders', label: lang === 'en' ? 'Orders' : 'অর্ডারসমূহ', icon: ShoppingBag },
                { id: 'customers', label: lang === 'en' ? 'Customers' : 'কাস্টমার', icon: Users },
                { id: 'coupons', label: lang === 'en' ? 'Coupons' : 'কুপন', icon: Ticket },
                { id: 'blogs', label: lang === 'en' ? 'Blogs' : 'ব্লগ', icon: Video },
                { id: 'reports', label: lang === 'en' ? 'Reports' : 'রিপোর্ট', icon: BarChart3 },
                { id: 'settings', label: lang === 'en' ? 'Settings' : 'সেটিংস', icon: Globe },
                { id: 'security', label: lang === 'en' ? 'Security' : 'সিকিউরিটি', icon: ShieldCheck },
                { id: 'ai', label: lang === 'en' ? 'AI' : 'এআই', icon: Bot },
              ].map((item) => (
                <Button 
                  key={item.id}
                  variant={adminTab === item.id ? 'default' : 'ghost'} 
                  size="lg" 
                  onClick={() => {
                    setAdminTab(item.id as any);
                    setIsAdminMenuOpen(false);
                  }}
                  className={`w-full justify-start rounded-xl gap-3 text-lg ${adminTab === item.id ? 'shadow-lg shadow-primary/20' : ''}`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {adminTab === 'products' && (
        <>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                    <Button onClick={seedProducts} variant="outline" className="hidden md:flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Test Products
                    </Button>
                    <Button onClick={() => {
                      setEditingProduct(null);
                      setFormData({
                        name: '', nameBn: '', description: '', descriptionBn: '',
                        price: 0, discountPercentage: 0, category: 'Vegetables',
                        image: '', images: [], video: '', unit: 'kg', unitBn: 'কেজি',
                        isStockOut: false, isBestSelling: false, isOffer: false
                      });
                      setIsAddProductOpen(true);
                    }} className="bg-primary text-white flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add New Product
                    </Button>
                  </div>
                </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-video relative">
                  <img src={product.image} className="w-full h-full object-cover" />
                  {product.discountPercentage && (
                    <Badge className="absolute top-2 right-2 bg-red-500">-{product.discountPercentage}%</Badge>
                  )}
                  {product.isStockOut && (
                    <Badge className="absolute top-2 left-2 bg-slate-900 text-white">Stock Out</Badge>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{product.name} / {product.nameBn}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-sm">
                    <span>Price: {product.price} {t.bdt}</span>
                    <span>Unit: {product.unit}</span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => openEdit(product)}>
                    Edit
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => deleteProduct(product.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </>
      )}

      {adminTab === 'categories' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">{lang === 'en' ? 'Manage Categories' : 'ক্যাটাগরি ম্যানেজমেন্ট'}</h2>
            <Button onClick={() => {
              setEditingCategory(null);
              setCategoryFormData({ name: '', nameBn: '', image: '', category: '' });
              setIsAddCategoryOpen(true);
            }} className="bg-primary text-white flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {lang === 'en' ? 'Add New Category' : 'নতুন ক্যাটাগরি যোগ করুন'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCategories.map(cat => (
              <Card key={cat.id} className="overflow-hidden">
                <div className="aspect-square p-4 bg-slate-50 flex items-center justify-center relative">
                  <img src={cat.image} className="w-24 h-24 object-contain" />
                  {cat.parentId && (
                    <Badge variant="secondary" className="absolute top-2 right-2">Sub</Badge>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{cat.name} / {cat.nameBn}</CardTitle>
                </CardHeader>
                <CardFooter className="gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => {
                    setEditingCategory(cat);
                    setCategoryFormData(cat);
                    setIsAddCategoryOpen(true);
                  }}>
                    Edit
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => deleteCategory(cat.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingCategory ? (lang === 'en' ? 'Edit Category' : 'ক্যাটাগরি এডিট করুন') : (lang === 'en' ? 'Add Category' : 'ক্যাটাগরি যোগ করুন')}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddCategory} className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{lang === 'en' ? 'Name (EN)' : 'নাম (ইংরেজি)'}</Label>
                    <Input 
                      value={categoryFormData.name} 
                      onChange={e => setCategoryFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{lang === 'en' ? 'Name (BN)' : 'নাম (বাংলা)'}</Label>
                    <Input 
                      value={categoryFormData.nameBn} 
                      onChange={e => setCategoryFormData(prev => ({ ...prev, nameBn: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{lang === 'en' ? 'Category Image' : 'ক্যাটাগরি ছবি'}</Label>
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                      {categoryFormData.image ? (
                        <img src={categoryFormData.image} className="w-full h-full object-contain" />
                      ) : (
                        <Upload className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2">
                          <div className="bg-primary h-1.5 rounded-full" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                      )}
                      <Input 
                        placeholder={lang === 'en' ? 'Image URL' : 'ছবির লিংক'}
                        value={categoryFormData.image} 
                        onChange={e => setCategoryFormData(prev => ({ ...prev, image: e.target.value }))}
                      />
                      <div className="relative">
                        <input 
                          type="file" 
                          id="category-img-upload-input" 
                          className="hidden" 
                          accept="image/*, .png, .jpg, .jpeg, .webp, .gif"
                          onChange={handleCategoryImgUpload}
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="w-full"
                          onClick={() => document.getElementById('category-img-upload-input')?.click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {lang === 'en' ? 'Upload Image' : 'ছবি আপলোড করুন'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{lang === 'en' ? 'Parent Category (Optional)' : 'প্রধান ক্যাটাগরি (ঐচ্ছিক)'}</Label>
                    <Select 
                      value={categoryFormData.parentId || 'none'} 
                      onValueChange={val => setCategoryFormData(prev => ({ ...prev, parentId: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Main Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None (Main Category)</SelectItem>
                        {featuredCategories.filter(c => !c.parentId && c.id !== editingCategory?.id).map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{lang === 'en' ? 'Internal Link (Slug)' : 'অভ্যন্তরীণ লিংক'}</Label>
                    <Select 
                      value={categoryFormData.category} 
                      onValueChange={val => setCategoryFormData(prev => ({ ...prev, category: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Slug" />
                      </SelectTrigger>
                      <SelectContent>
                        {REAL_CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddCategoryOpen(false)} disabled={uploading.category}>Cancel</Button>
                  <Button type="submit" disabled={uploading.category}>
                    {uploading.category ? (lang === 'en' ? 'Uploading...' : 'আপলোড হচ্ছে...') : (editingCategory ? (lang === 'en' ? 'Update' : 'আপডেট') : (lang === 'en' ? 'Add' : 'যোগ করুন'))}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}

      {adminTab === 'settings' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Site Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Top Bar Offer (English)</Label>
                <Input 
                  value={siteSettings?.topOffer || ''} 
                  onChange={e => setSiteSettings({...siteSettings, topOffer: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Top Bar Offer (Bangla)</Label>
                <Input 
                  value={siteSettings?.topOfferBn || ''} 
                  onChange={e => setSiteSettings({...siteSettings, topOfferBn: e.target.value})} 
                />
              </div>

            <Button 
              onClick={async () => {
                try {
                  await setDoc(doc(db, 'settings', 'site'), siteSettings);
                  toast.success(lang === 'en' ? 'Settings saved!' : 'সেটিংস সেভ করা হয়েছে!');
                } catch (error) {
                  toast.error('Failed to save settings');
                }
              }}
              className="bg-primary text-white"
            >
              Save Settings
            </Button>
          </CardContent>
        </Card>
      )}

      {adminTab === 'ai' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>AI & Telegram Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isTelegramUnlocked ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Secure section. Please enter password to manage AI and Telegram automation.</p>
                <div className="flex gap-2">
                  <Input 
                    type="password" 
                    placeholder="Enter Password" 
                    value={telegramPassword} 
                    onChange={e => setTelegramPassword(e.target.value)} 
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (telegramPassword === 'HK9080') {
                          setIsTelegramUnlocked(true);
                          toast.success('Unlocked Settings');
                        } else {
                          toast.error('Incorrect Password');
                        }
                      }
                    }}
                  />
                  <Button 
                    type="button"
                    onClick={() => {
                      if (telegramPassword === 'HK9080') {
                        setIsTelegramUnlocked(true);
                        toast.success('Unlocked Settings');
                      } else {
                        toast.error('Incorrect Password');
                      }
                    }}
                  >
                    Unlock
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Telegram Bot Token</Label>
                  <Input 
                    value={siteSettings?.telegramBotToken || ''} 
                    onChange={e => setSiteSettings({...siteSettings, telegramBotToken: e.target.value})} 
                    placeholder="Enter Bot Token"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telegram Chat ID</Label>
                  <Input 
                    value={siteSettings?.telegramChatId || ''} 
                    onChange={e => setSiteSettings({...siteSettings, telegramChatId: e.target.value})} 
                    placeholder="Enter Chat ID"
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={async () => {
                      try {
                        await setDoc(doc(db, 'settings', 'site'), siteSettings);
                        toast.success(lang === 'en' ? 'AI Settings saved!' : 'এআই সেটিংস সেভ করা হয়েছে!');
                      } catch (error) {
                        toast.error('Failed to save settings');
                      }
                    }}
                    className="bg-primary text-white"
                  >
                    Save AI Settings
                  </Button>
                  <Button variant="outline" onClick={() => setIsTelegramUnlocked(false)}>Lock Settings</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {adminTab === 'blogs' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Video Blogs</h3>
            <Button onClick={() => setIsAddBlogOpen(true)} className="bg-primary text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add New Blog
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map(blog => (
              <Card key={blog.id} className="overflow-hidden">
                <div className="aspect-video relative">
                  <video src={blog.videoUrl} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <Play className="w-12 h-12 text-white opacity-80" />
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{blog.title} / {blog.titleBn}</CardTitle>
                </CardHeader>
                <CardFooter>
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={async () => {
                      if (confirm('Delete this blog?')) {
                        await deleteDoc(doc(db, 'blogs', blog.id));
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Blog
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <Dialog open={isAddBlogOpen} onOpenChange={setIsAddBlogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Video Blog</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Title (English)</Label>
                  <Input value={blogFormData.title} onChange={e => setBlogFormData({...blogFormData, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Title (Bangla)</Label>
                  <Input value={blogFormData.titleBn} onChange={e => setBlogFormData({...blogFormData, titleBn: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blog-video-upload">Video File</Label>
                  <Input 
                    id="blog-video-upload"
                    type="file" 
                    accept="video/*, .mp4, .mov, .avi" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (!auth.currentUser) {
                          toast.error(lang === 'en' ? 'Please login to upload' : 'আপলোড করতে লগিন করুন');
                          return;
                        }
                        const loadingToast = toast.loading(lang === 'en' ? 'Uploading video...' : 'ভিডিও আপলোড হচ্ছে...');
                        setUploading(prev => ({ ...prev, video: true }));
                        try {
                          const storageRef = ref(storage, `blogs/${Date.now()}_${file.name}`);
                          await uploadBytes(storageRef, file);
                          const url = await getDownloadURL(storageRef);
                          setBlogFormData({...blogFormData, videoUrl: url});
                          toast.dismiss(loadingToast);
                          toast.success(lang === 'en' ? 'Video uploaded' : 'ভিডিও আপলোড হয়েছে');
                        } catch (error: any) {
                          console.error("Blog upload error", error);
                          toast.dismiss(loadingToast);
                          toast.error(lang === 'en' ? 'Upload failed' : 'আপলোড ব্যর্থ হয়েছে');
                        } finally {
                          setUploading(prev => ({ ...prev, video: false }));
                        }
                      }
                    }} 
                  />
                  {uploading.video && <p className="text-xs text-primary animate-pulse">Uploading video...</p>}
                </div>
                <Button 
                  className="w-full bg-primary text-white"
                  disabled={!blogFormData.videoUrl || uploading.video}
                  onClick={async () => {
                    await addDoc(collection(db, 'blogs'), {
                      ...blogFormData,
                      createdAt: serverTimestamp()
                    });
                    setIsAddBlogOpen(false);
                    setBlogFormData({ title: '', titleBn: '', videoUrl: '' });
                  }}
                >
                  Add Blog
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {adminTab === 'orders' && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold">Order Management</h3>
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left min-w-[1200px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 font-bold text-sm">Order ID</th>
                    <th className="px-6 py-4 font-bold text-sm">Customer</th>
                    <th className="px-6 py-4 font-bold text-sm">Products</th>
                    <th className="px-6 py-4 font-bold text-sm">Address</th>
                    <th className="px-6 py-4 font-bold text-sm">Total</th>
                    <th className="px-6 py-4 font-bold text-sm">Coupon</th>
                    <th className="px-6 py-4 font-bold text-sm">Status</th>
                    <th className="px-6 py-4 font-bold text-sm">Notes</th>
                    <th className="px-6 py-4 font-bold text-sm">Payment</th>
                    <th className="px-6 py-4 font-bold text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono">
                        {order.id.startsWith('SUF-') ? order.id : `#${order.id.slice(0, 8)}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold">{order.customerName}</div>
                        <div className="text-xs text-slate-500">{order.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="text-xs bg-slate-100 px-2 py-1 rounded-md flex justify-between gap-4">
                              <span className="font-medium">{lang === 'en' ? item.name : item.nameBn}</span>
                              <span className="text-primary font-bold whitespace-nowrap">x{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs max-w-[400px] break-words" title={order.address}>
                          {order.address}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold">{order.total} {t.bdt}</td>
                      <td className="px-6 py-4 text-sm">
                        {order.couponCode ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            {order.couponCode} (-{order.discount} {t.bdt})
                          </Badge>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={`
                          ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : ''}
                          ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : ''}
                          ${order.status === 'processing' ? 'bg-blue-100 text-blue-700' : ''}
                          ${order.status === 'cancelled' ? 'bg-red-100 text-red-700' : ''}
                        `}>
                          {order.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs max-w-[300px] break-words text-slate-500 italic" title={order.notes}>
                          {order.notes || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">{order.paymentMethod}</td>
                      <td className="px-6 py-4 flex items-center gap-2">
                        <Select 
                          defaultValue={order.status}
                          onValueChange={async (val) => {
                            await updateDoc(doc(db, 'orders', order.id), { status: val });
                          }}
                        >
                          <SelectTrigger className="w-[120px] h-8 text-[10px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                            <SelectItem value="refunded">Refunded</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="w-8 h-8 rounded-lg"
                          onClick={() => deleteOrder(order.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'customers' && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold">Customer Management</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customers.map(customer => (
              <Card key={customer.uid} className={customer.isBlocked ? 'opacity-60 grayscale' : ''}>
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold">
                    {customer.displayName?.[0] || customer.email[0].toUpperCase()}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{customer.displayName || 'Anonymous'}</CardTitle>
                    <p className="text-sm text-slate-500">{customer.email}</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-slate-400">Role: {customer.role}</div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button 
                    variant={customer.isBlocked ? 'default' : 'destructive'} 
                    className="flex-1"
                    onClick={async () => {
                      await updateDoc(doc(db, 'users', customer.uid), { isBlocked: !customer.isBlocked });
                    }}
                  >
                    {customer.isBlocked ? <RefreshCcw className="w-4 h-4 mr-2" /> : <Ban className="w-4 h-4 mr-2" />}
                    {customer.isBlocked ? 'Unblock' : 'Block'}
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="icon"
                    onClick={() => deleteCustomer(customer.uid)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {adminTab === 'coupons' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold">Coupons & Discounts</h3>
            <Button onClick={() => setIsAddCouponOpen(true)} className="bg-primary text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create Coupon
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map(coupon => (
              <Card key={coupon.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="text-primary font-mono text-lg">{coupon.code}</Badge>
                    <Badge className={coupon.isActive ? 'bg-green-500' : 'bg-slate-400'}>
                      {coupon.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {coupon.discountType === 'percentage' ? `${coupon.value}%` : `${coupon.value} ${t.bdt}`} OFF
                  </div>
                  <p className="text-sm text-slate-500 mt-2">Min Purchase: {coupon.minPurchase || 0} {t.bdt}</p>
                  <p className="text-xs text-slate-400 mt-1">Expires: {coupon.expiryDate}</p>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={async () => {
                      await updateDoc(doc(db, 'coupons', coupon.id), { isActive: !coupon.isActive });
                    }}
                  >
                    {coupon.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="icon"
                    onClick={async () => {
                      if (confirm('Delete this coupon?')) {
                        await deleteDoc(doc(db, 'coupons', coupon.id));
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <Dialog open={isAddCouponOpen} onOpenChange={setIsAddCouponOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Coupon</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Coupon Code</Label>
                  <Input 
                    placeholder="e.g. SAVE20" 
                    value={couponFormData.code} 
                    onChange={e => setCouponFormData({...couponFormData, code: e.target.value.toUpperCase()})} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Discount Type</Label>
                    <Select 
                      value={couponFormData.discountType} 
                      onValueChange={(val: any) => setCouponFormData({...couponFormData, discountType: val})}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Value</Label>
                    <Input 
                      type="number" 
                      value={couponFormData.value} 
                      onChange={e => setCouponFormData({...couponFormData, value: Number(e.target.value)})} 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Min Purchase</Label>
                    <Input 
                      type="number" 
                      value={couponFormData.minPurchase} 
                      onChange={e => setCouponFormData({...couponFormData, minPurchase: Number(e.target.value)})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expiry Date</Label>
                    <Input 
                      type="date" 
                      value={couponFormData.expiryDate} 
                      onChange={e => setCouponFormData({...couponFormData, expiryDate: e.target.value})} 
                    />
                  </div>
                </div>
                <Button 
                  className="w-full bg-primary text-white"
                  disabled={!couponFormData.code || !couponFormData.value}
                  onClick={async () => {
                    await addDoc(collection(db, 'coupons'), {
                      ...couponFormData,
                      createdAt: serverTimestamp()
                    });
                    setIsAddCouponOpen(false);
                    setCouponFormData({ code: '', discountType: 'percentage', value: 0, minPurchase: 0, expiryDate: '', isActive: true });
                  }}
                >
                  Create Coupon
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {adminTab === 'reports' && (
        <div className="space-y-8">
          <h3 className="text-2xl font-bold">Reporting & Analytics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary text-white">
              <CardHeader>
                <CardTitle className="text-sm opacity-80">Total Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {orders.reduce((acc, curr) => acc + curr.total, 0)} {t.bdt}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-slate-500">Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{orders.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-slate-500">Total Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{customers.length}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Stock Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.map(product => (
                  <div key={product.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <img src={product.image} className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <div className="font-bold">{product.name}</div>
                        <div className="text-xs text-slate-500">{product.category}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">In Stock</div>
                      <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Available</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {adminTab === 'security' && (
        <div className="space-y-8">
          <h3 className="text-2xl font-bold">Security & Access Control</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  Admin Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-500">Manage who has administrative access to this dashboard.</p>
                <div className="space-y-2">
                  {customers.filter(c => c.role === 'admin').map(admin => (
                    <div key={admin.uid} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <div className="text-sm font-bold">{admin.email}</div>
                      <Badge className="bg-primary">ADMIN</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ban className="w-5 h-5 text-red-500" />
                  Blocked Users
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-500">Users who are currently restricted from accessing the store.</p>
                <div className="space-y-2">
                  {customers.filter(c => c.isBlocked).map(blocked => (
                    <div key={blocked.uid} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                      <div className="text-sm font-bold text-red-700">{blocked.email}</div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-700 hover:bg-red-100"
                        onClick={async () => {
                          await updateDoc(doc(db, 'users', blocked.uid), { isBlocked: false });
                        }}
                      >
                        Unblock
                      </Button>
                    </div>
                  ))}
                  {customers.filter(c => c.isBlocked).length === 0 && (
                    <div className="text-center py-4 text-slate-400 text-sm italic">No blocked users</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

              <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Name (English)</Label>
                        <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Name (Bangla)</Label>
                        <Input value={formData.nameBn} onChange={e => setFormData({...formData, nameBn: e.target.value})} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Description (English)</Label>
                        <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label>Description (Bangla)</Label>
                        <Input value={formData.descriptionBn} onChange={e => setFormData({...formData, descriptionBn: e.target.value})} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Price (BDT)</Label>
                        <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Discount (%)</Label>
                        <Input type="number" value={formData.discountPercentage} onChange={e => setFormData({...formData, discountPercentage: Number(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={formData.category} onValueChange={val => setFormData({...formData, category: val as Category})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {REAL_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Unit (English)</Label>
                        <Input value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Unit (Bangla)</Label>
                        <Input value={formData.unitBn} onChange={e => setFormData({...formData, unitBn: e.target.value})} required />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-2">
                      <div className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          id="isStockOut"
                          checked={formData.isStockOut}
                          onChange={e => setFormData({...formData, isStockOut: e.target.checked})}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                        />
                        <Label htmlFor="isStockOut" className="text-red-600 font-bold cursor-pointer text-xs">
                          Stock Out
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          id="isBestSelling"
                          checked={formData.isBestSelling}
                          onChange={e => setFormData({...formData, isBestSelling: e.target.checked})}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                        />
                        <Label htmlFor="isBestSelling" className="text-secondary font-bold cursor-pointer text-xs">
                          Best Selling
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          id="isOffer"
                          checked={formData.isOffer}
                          onChange={e => setFormData({...formData, isOffer: e.target.checked})}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                        />
                        <Label htmlFor="isOffer" className="text-primary font-bold cursor-pointer text-xs">
                          Offer Product
                        </Label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="product-images-upload">Product Images</Label>
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                          <Input 
                            id="product-images-upload"
                            type="file" 
                            accept="image/*, .png, .jpg, .jpeg, .webp, .gif" 
                            multiple
                            onChange={e => handleFileUpload(e, 'images')}
                            className="flex-1"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Input 
                            placeholder="Or paste image URL" 
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = (e.target as HTMLInputElement).value;
                                if (val) {
                                  const formattedUrl = formatImageUrl(val);
                                  setFormData(prev => ({
                                    ...prev,
                                    images: [...(prev.images || []), formattedUrl],
                                    image: prev.image || formattedUrl
                                  }));
                                  (e.target as HTMLInputElement).value = '';
                                }
                              }
                            }}
                            className="flex-1"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                              const val = input.value;
                              if (val) {
                                const formattedUrl = formatImageUrl(val);
                                setFormData(prev => ({
                                  ...prev,
                                  images: [...(prev.images || []), formattedUrl],
                                  image: prev.image || formattedUrl
                                }));
                                input.value = '';
                              }
                            }}
                          >
                            Add URL
                          </Button>
                        </div>
                      </div>
                      {uploading.images && (
                        <div className="space-y-1 mt-2">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Uploading...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-primary h-full transition-all duration-300" 
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        {formData.images?.map((img, idx) => (
                          <div key={idx} className="relative group aspect-square">
                            <img src={img} className="w-full h-full object-cover rounded border" />
                            <button 
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            {formData.image === img && (
                              <Badge className="absolute bottom-0 left-0 right-0 rounded-none text-[8px] py-0 justify-center">Main</Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="product-video-upload">Video (Optional)</Label>
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                          <Input 
                            id="product-video-upload"
                            type="file" 
                            accept="video/*, .mp4, .mov, .avi" 
                            onChange={e => handleFileUpload(e, 'video')}
                            className="flex-1"
                          />
                        </div>
                        <Input 
                          placeholder="Or paste video URL" 
                          value={formData.video} 
                          onChange={e => setFormData({...formData, video: e.target.value})} 
                          className="flex-1"
                        />
                      </div>
                      {uploading.video && <p className="text-xs text-primary animate-pulse">Uploading video...</p>}
                      {formData.video && <p className="text-xs text-green-600">Video attached ✓</p>}
                    </div>
                    <DialogFooter>
                      <Button type="submit" className="bg-primary text-white w-full" disabled={uploading.images || uploading.video}>
                        {uploading.images || uploading.video ? 'Uploading...' : 'Save Product'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </motion.div>
          )}

          {view === 'confirmation' && (
            <motion.div 
              key="confirmation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-3xl mx-auto px-4 py-12"
            >
              <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                <div className="bg-primary p-12 text-center text-white relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-24 -left-24 w-64 h-64 bg-white rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white rounded-full blur-3xl" />
                  </div>
                  
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12, stiffness: 200 }}
                    className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-6 border border-white/30"
                  >
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </motion.div>
                  
                  <h2 className="text-4xl font-bold mb-4">{t.thankYou}</h2>
                  <div className="space-y-2 text-primary-foreground/90 max-w-md mx-auto leading-relaxed">
                    <p className="text-xl font-medium">{t.orderConfirmedMsg}</p>
                    <p className="text-sm opacity-80">{t.representativeCallMsg}</p>
                    <p className="text-lg font-bold mt-4">{t.thanks}</p>
                  </div>
                </div>

                <div className="p-8 md:p-12 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <Tag className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">{t.orderId}</p>
                          <p className="text-lg font-bold text-slate-900">{lastOrderId}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <FileText className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">{lang === 'en' ? 'Total Amount' : 'মোট টাকা'}</p>
                          <p className="text-lg font-bold text-slate-900">{cartTotal + 100} {t.bdt}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <h4 className="font-bold flex items-center gap-2 text-slate-900">
                          <MapPin className="w-5 h-5 text-primary" />
                          {t.deliveryLocation}
                        </h4>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-slate-600 text-sm leading-relaxed">{checkoutData.address}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-bold flex items-center gap-2 text-slate-900">
                          <Truck className="w-5 h-5 text-primary" />
                          {t.trackingInfo}
                        </h4>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <p className="text-sm font-medium text-slate-900">{t.outForDelivery}</p>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 ml-5">{t.estimatedTime}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <Button 
                      onClick={generateInvoice}
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white h-14 rounded-2xl gap-2 text-lg font-bold shadow-xl shadow-slate-200 transition-all"
                    >
                      <Download className="w-5 h-5" />
                      {t.downloadInvoice}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setCart([]);
                        setView('home');
                      }}
                      className="flex-1 h-14 rounded-2xl text-lg font-bold border-2 hover:bg-slate-50 transition-all"
                    >
                      {t.backToHome}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Product Detail Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => {
        if (!open) {
          setSelectedProduct(null);
          setActiveImage(null);
          setDetailQuantity(1);
          setActiveTab('description');
        }
      }}>
        <DialogContent className="w-[95vw] sm:max-w-[90vw] md:max-w-6xl p-0 overflow-hidden border-none rounded-[2rem] sm:rounded-[3rem] bg-white shadow-2xl">
          {selectedProduct && (
            <div className="flex flex-col max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                {/* Image Section */}
                <div className="md:col-span-7 p-4 sm:p-10 bg-slate-50/50 flex flex-col md:flex-row gap-8">
                  {/* Thumbnails Sidebar - Desktop Left, Mobile Bottom */}
                  {selectedProduct.images && selectedProduct.images.length > 0 && (
                    <div className="flex md:flex-col gap-4 order-2 md:order-1 overflow-x-auto md:overflow-y-auto no-scrollbar md:w-24 flex-shrink-0">
                      {[selectedProduct.image, ...(selectedProduct.images || [])].filter((v, i, a) => a.indexOf(v) === i).map((img, idx) => (
                        <div 
                          key={idx}
                          onClick={() => setActiveImage(img)}
                          className={`w-16 h-16 sm:w-20 sm:h-20 md:w-20 md:h-20 rounded-2xl overflow-hidden cursor-pointer border-2 transition-all flex-shrink-0 bg-white ${
                            activeImage === img ? 'border-primary shadow-lg scale-105' : 'border-transparent hover:border-primary/30'
                          }`}
                        >
                          <img src={img} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Main Image */}
                  <div className="flex-1 order-1 md:order-2 relative group flex items-center justify-center">
                    <div className="w-full aspect-square rounded-[2.5rem] overflow-hidden bg-white shadow-inner flex items-center justify-center p-6 sm:p-10">
                      <motion.img 
                        key={activeImage}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        src={activeImage || selectedProduct.image} 
                        alt={selectedProduct.name} 
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {selectedProduct.discountPercentage && selectedProduct.discountPercentage > 0 && (
                      <Badge className="absolute top-6 right-6 bg-secondary text-secondary-foreground font-black px-5 py-2.5 rounded-2xl text-sm shadow-xl">
                        SAVE {selectedProduct.discountPercentage}%
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Info Section */}
                <div className="md:col-span-5 p-6 sm:p-12 flex flex-col bg-white">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-6">
                      <Badge variant="outline" className="rounded-full px-5 py-1.5 border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        {lang === 'en' ? selectedProduct.category : selectedProduct.category}
                      </Badge>
                      <div className="flex items-center text-yellow-500 font-bold text-sm bg-yellow-50 px-3 py-1 rounded-full">
                        <Star className="w-4 h-4 fill-current mr-1" />
                        4.8
                      </div>
                    </div>

                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight">
                      {lang === 'en' ? selectedProduct.name : selectedProduct.nameBn}
                    </h2>

                    <div className="flex items-baseline gap-5 mb-10">
                      {selectedProduct.discountPercentage && selectedProduct.discountPercentage > 0 ? (
                        <>
                          <span className="text-4xl sm:text-5xl font-black text-primary">
                            ৳{getDiscountedPrice(selectedProduct.price, selectedProduct.discountPercentage)}
                          </span>
                          <span className="text-2xl text-slate-300 line-through font-bold">
                            ৳{selectedProduct.price}
                          </span>
                        </>
                      ) : (
                        <span className="text-4xl sm:text-5xl font-black text-primary">৳{selectedProduct.price}</span>
                      )}
                    </div>

                    <div className="space-y-10">
                      {/* Quantity Selector */}
                      <div className="flex items-center gap-8">
                        <span className="font-black text-slate-900 text-lg">{lang === 'en' ? 'Quantity:' : 'পরিমাণ:'}</span>
                        <div className="flex items-center bg-slate-50 rounded-[1.5rem] p-1.5 border border-slate-100 shadow-sm">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="w-12 h-12 rounded-xl hover:bg-white hover:shadow-md transition-all"
                            onClick={() => setDetailQuantity(Math.max(1, detailQuantity - 1))}
                          >
                            <Minus className="w-5 h-5" />
                          </Button>
                          <span className="w-14 text-center font-black text-2xl text-slate-900">{detailQuantity}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="w-12 h-12 rounded-xl hover:bg-white hover:shadow-md transition-all"
                            onClick={() => setDetailQuantity(detailQuantity + 1)}
                          >
                            <Plus className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Button 
                          className="h-16 rounded-[1.5rem] bg-[#FF9933] hover:bg-[#E68A2E] text-white font-black text-lg shadow-xl shadow-orange-200 gap-3 group"
                          onClick={() => {
                            for(let i=0; i<detailQuantity; i++) addToCart(selectedProduct);
                            setSelectedProduct(null);
                            setIsCartOpen(true);
                          }}
                        >
                          <ShoppingCart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          {lang === 'en' ? 'ADD TO CART' : 'কার্টে যোগ করুন'}
                        </Button>
                        <Button 
                          className="h-16 rounded-[1.5rem] bg-[#001F1F] hover:bg-black text-white font-black text-lg shadow-xl shadow-slate-200"
                          onClick={() => {
                            for(let i=0; i<detailQuantity; i++) addToCart(selectedProduct);
                            setSelectedProduct(null);
                            setView('checkout');
                          }}
                        >
                          {lang === 'en' ? 'BUY NOW' : 'সরাসরি কিনুন'}
                        </Button>
                        <Button 
                          className="h-16 rounded-[1.5rem] bg-[#25D366] hover:bg-[#128C7E] text-white font-black text-lg shadow-xl shadow-green-100 gap-3 group"
                          onClick={() => window.open(`https://wa.me/${t.phone.replace(/\D/g, '')}?text=I want to order ${selectedProduct.name}`, '_blank')}
                        >
                          <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          {lang === 'en' ? 'WhatsApp' : 'হোয়াটসঅ্যাপ'}
                        </Button>
                        <Button 
                          className="h-16 rounded-[1.5rem] bg-[#2B4593] hover:bg-[#1A2E6B] text-white font-black text-lg shadow-xl shadow-blue-100 gap-3 group"
                          onClick={() => window.open(`tel:${t.phone}`, '_blank')}
                        >
                          <PhoneCall className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          {lang === 'en' ? 'Call Now' : 'কল করুন'}
                        </Button>
                      </div>

                      {/* Brand Section */}
                      <div className="pt-8 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-slate-400 font-black uppercase text-[10px] tracking-[0.2em]">Brand:</span>
                          <div className="flex items-center gap-3 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xs">S</div>
                            <span className="font-black text-slate-900 text-sm tracking-tight">{lang === 'en' ? 'Sufrion' : 'সুফ্রিওন'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs Section */}
              <div className="border-t border-slate-100 bg-slate-50/30">
                <div className="max-w-7xl mx-auto px-6 sm:px-10">
                  <div className="flex gap-8 border-b border-slate-100">
                    <button 
                      onClick={() => setActiveTab('description')}
                      className={`py-6 font-black text-lg relative transition-all ${
                        activeTab === 'description' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {t.description}
                      {activeTab === 'description' && (
                        <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full" />
                      )}
                    </button>
                    <button 
                      onClick={() => setActiveTab('reviews')}
                      className={`py-6 font-black text-lg relative transition-all ${
                        activeTab === 'reviews' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {t.reviews} ({selectedProduct.reviews.length})
                      {activeTab === 'reviews' && (
                        <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full" />
                      )}
                    </button>
                  </div>

                  <div className="py-10">
                    <AnimatePresence mode="wait">
                      {activeTab === 'description' ? (
                        <motion.div 
                          key="desc"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="prose prose-slate max-w-none"
                        >
                          <p className="text-slate-600 text-lg leading-relaxed">
                            {lang === 'en' ? selectedProduct.description : selectedProduct.descriptionBn}
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="rev"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-6"
                        >
                          {selectedProduct.reviews.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {selectedProduct.reviews.map(review => (
                                <div key={review.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                                  <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                                        <UserIcon className="w-5 h-5" />
                                      </div>
                                      <div>
                                        <div className="font-black text-slate-900">{review.user}</div>
                                        <div className="text-xs text-slate-400 font-medium">{review.date}</div>
                                      </div>
                                    </div>
                                    <div className="flex text-yellow-500">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  <p className="text-slate-600 leading-relaxed italic">"{review.comment}"</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-12 bg-white rounded-[2rem] border border-dashed border-slate-200">
                              <MessageCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                              <p className="text-slate-400 font-medium">{lang === 'en' ? 'No reviews yet for this product.' : 'এই পণ্যের জন্য এখনও কোনো রিভিউ নেই।'}</p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 pt-24 pb-32 md:pb-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
            <div className="space-y-8">
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">S</div>
                <h3 className="text-2xl font-black text-white tracking-tight">{t.shopName}</h3>
              </div>
              <p className="text-base leading-relaxed opacity-80">
                {lang === 'en' 
                  ? 'Your trusted partner for fresh organic groceries and premium daily essentials in Bangladesh. Quality guaranteed from source to doorstep.' 
                  : 'বাংলাদেশে তাজা অর্গানিক মুদি পণ্য এবং প্রিমিয়াম দৈনন্দিন প্রয়োজনীয় জিনিসের জন্য আপনার বিশ্বস্ত সঙ্গী। উৎস থেকে দোরগোড়া পর্যন্ত গুণমান নিশ্চিত।'}
              </p>
              <div className="flex items-center gap-4">
                {[Facebook, Instagram, MessageCircle].map((Icon, i) => (
                  <Button key={i} variant="ghost" size="icon" className="w-12 h-12 rounded-xl bg-slate-900 hover:bg-primary hover:text-white transition-all">
                    <Icon className="w-6 h-6" />
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-black text-lg mb-8 uppercase tracking-widest">{lang === 'en' ? 'Quick Links' : 'দ্রুত লিঙ্ক'}</h4>
              <ul className="space-y-4 text-base">
                {[t.allCategories, lang === 'en' ? 'Offers' : 'অফার', lang === 'en' ? 'About Us' : 'আমাদের সম্পর্কে', lang === 'en' ? 'Privacy Policy' : 'প্রাইভেসি পলিসি'].map((link, i) => (
                  <li key={i} className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2 group">
                    <ChevronRight className="w-4 h-4 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                    {link}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-black text-lg mb-8 uppercase tracking-widest">{t.contactInfo}</h4>
              <ul className="space-y-6 text-base">
                <li className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <span className="flex-1">{t.address}</span>
                </li>
                <li className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <Phone className="w-5 h-5" />
                  </div>
                  <span>{t.phone}</span>
                </li>
                <li className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <Mail className="w-5 h-5" />
                  </div>
                  <span>{t.email}</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800">
              <h4 className="text-white font-black text-lg mb-6 uppercase tracking-widest">{lang === 'en' ? 'Newsletter' : 'নিউজলেটার'}</h4>
              <p className="text-sm mb-6 opacity-70">{lang === 'en' ? 'Subscribe to get special offers and updates.' : 'বিশেষ অফার এবং আপডেট পেতে সাবস্ক্রাইব করুন।'}</p>
              <div className="space-y-3">
                <Input placeholder={lang === 'en' ? 'Your Email' : 'আপনার ইমেইল'} className="bg-slate-950 border-slate-800 h-12 rounded-xl" />
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl">
                  {lang === 'en' ? 'Subscribe' : 'সাবস্ক্রাইব'}
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium">
            <p>© {new Date().getFullYear()} {t.shopName}. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-white cursor-pointer transition-colors">Cookies</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-slate-100 md:hidden z-50 px-6 h-20 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.08)] rounded-t-[2rem]">
        <button 
          onClick={() => setView('home')}
          className={`flex flex-col items-center gap-1.5 transition-all ${view === 'home' ? 'text-primary scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Home className={`w-6 h-6 ${view === 'home' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'en' ? 'Home' : 'হোম'}</span>
        </button>
        <button 
          className={`flex flex-col items-center gap-1.5 transition-all ${isMenuOpen ? 'text-primary scale-110' : 'text-slate-400 hover:text-slate-600'}`}
          onClick={() => setIsMenuOpen(true)}
        >
          <LayoutGrid className={`w-6 h-6 ${isMenuOpen ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'en' ? 'Menu' : 'মেনু'}</span>
        </button>
        <button 
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center gap-1.5 relative group"
        >
          <div className="bg-primary text-white w-14 h-14 rounded-2xl flex items-center justify-center -mt-12 shadow-2xl shadow-primary/40 border-4 border-white group-active:scale-95 transition-transform">
            <ShoppingCart className="w-7 h-7" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider mt-1">{lang === 'en' ? 'Cart' : 'কার্ট'}</span>
        </button>
        <button 
          className="flex flex-col items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-all"
          onClick={() => {
            const searchInput = document.getElementById('mobile-search-input');
            searchInput?.focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Search className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'en' ? 'Search' : 'সার্চ'}</span>
        </button>
        <button 
          onClick={() => setIsComingSoonOpen(true)}
          className={`flex flex-col items-center gap-1.5 transition-all ${isComingSoonOpen ? 'text-primary scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <UserIcon className={`w-6 h-6 ${isComingSoonOpen ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'en' ? 'Account' : 'অ্যাকাউন্ট'}</span>
        </button>
      </div>

      {/* Floating Cart for Desktop/Mobile */}
      <motion.div 
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed right-4 bottom-24 md:right-6 md:bottom-10 z-40 flex flex-col gap-4"
      >
        <Button 
          onClick={() => setIsCartOpen(true)}
          className="w-16 h-24 bg-primary hover:bg-primary/90 text-white flex flex-col items-center justify-center rounded-2xl shadow-2xl shadow-primary/30 border-2 border-white/20 p-0 group overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          <ShoppingBag className="w-7 h-7 mb-2 relative z-10" />
          <div className="text-[10px] font-black leading-none relative z-10">{cartCount} Items</div>
          <div className="text-[10px] font-black mt-1.5 relative z-10">৳{cartTotal}</div>
        </Button>
        
        <div className="relative group">
          <Button 
            className="w-16 h-16 bg-[#25D366] hover:bg-[#128C7E] text-white flex flex-col items-center justify-center rounded-2xl shadow-2xl shadow-green-500/30 border-2 border-white/20"
            onClick={() => window.open(`https://wa.me/${t.phone.replace(/\D/g, '')}`, '_blank')}
          >
            <MessageCircle className="w-9 h-9 group-hover:scale-110 transition-transform" />
          </Button>
          <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-white text-slate-900 px-4 py-2 rounded-xl text-sm font-black shadow-2xl opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none border border-slate-100 translate-x-4 group-hover:translate-x-0">
            {lang === 'en' ? 'Support Chat' : 'সাপোর্ট চ্যাট'}
          </span>
        </div>
      </motion.div>
      {/* Mobile Menu Sheet */}
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0 rounded-r-[2rem]">
          <SheetHeader className="p-6 border-b border-slate-100">
            <SheetTitle className="text-2xl font-black text-primary flex items-center gap-2">
              <LayoutGrid className="w-6 h-6" />
              {lang === 'en' ? 'Categories' : 'ক্যাটাগরি সমূহ'}
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-100px)] p-6">
            <div className="grid grid-cols-1 gap-3">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'ghost'}
                  className={`w-full justify-start h-14 rounded-xl text-lg font-bold gap-4 transition-all ${
                    selectedCategory === cat 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'text-slate-600 hover:bg-primary/5 hover:text-primary'
                  }`}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsMenuOpen(false);
                    const categoriesSection = document.getElementById('categories-section');
                    categoriesSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                >
                  <div className={`w-2 h-2 rounded-full ${selectedCategory === cat ? 'bg-white' : 'bg-primary/30'}`} />
                  {cat === 'All' ? t.allCategories : (lang === 'en' ? cat : cat)}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Coming Soon Dialog */}
      <Dialog open={isComingSoonOpen} onOpenChange={setIsComingSoonOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-8">
          <div className="flex flex-col items-center text-center py-8">
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mb-6 animate-bounce">
              <Clock className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
              {lang === 'en' ? 'Coming Soon!' : 'শীঘ্রই আসছে!'}
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8">
              {lang === 'en' 
                ? 'We are working hard to bring you the best account experience. Stay tuned!' 
                : 'আমরা আপনাকে সেরা অ্যাকাউন্ট অভিজ্ঞতা দেওয়ার জন্য কঠোর পরিশ্রম করছি। সাথেই থাকুন!'}
            </p>
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-14 rounded-xl text-lg shadow-xl shadow-primary/20"
              onClick={() => setIsComingSoonOpen(false)}
            >
              {lang === 'en' ? 'Got it' : 'ঠিক আছে'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
