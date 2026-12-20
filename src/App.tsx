import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AmbientAudioToggle } from './components/AmbientAudioToggle';
import { CartDrawer } from './components/CartDrawer';
import { CollectionSection } from './components/CollectionSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { HeroSection } from './components/HeroSection';
import { IntroLoader } from './components/IntroLoader';
import { IntroVideoStage } from './components/IntroVideoStage';
import { Navbar } from './components/Navbar';
import { OrnamentShowcaseStage } from './components/OrnamentShowcaseStage';
import { PhilosophySection } from './components/PhilosophySection';
import { PreOrderModal } from './components/PreOrderModal';
import {
  CartItem,
  MetalOption,
  RINGS,
  RingCategory,
  RingProduct,
} from './data/rings';

export default function App() {
  const [introProgress, setIntroProgress] = useState(0);
  const [introLoaded, setIntroLoaded] = useState(false);
  const [introVideoDone, setIntroVideoDone] = useState(false);
  const [activeCategory, setActiveCategory] = useState<RingCategory>('all');
  const [ringsRevealed, setRingsRevealed] = useState(false);
  const [hoveredRing, setHoveredRing] = useState<RingProduct | null>(null);
  const [selectedRing, setSelectedRing] = useState<RingProduct | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [modalRing, setModalRing] = useState<RingProduct | null>(null);

  // Track scroll progress through the 210vh hero (110vh travel = 1.1 * innerHeight)
  useEffect(() => {
    const onScroll = () => {
      const heroTravel = Math.max(1, window.innerHeight * 1.05);
      const p = Math.max(0, Math.min(1, window.scrollY / heroTravel));
      setIntroProgress(p);
      if (p >= 0.72) {
        setRingsRevealed(true);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleResetToRuby = () => {
    setSelectedRing(null);
    setHoveredRing(null);
    setRingsRevealed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (config: {
    ring: RingProduct;
    metal: MetalOption;
    carat: string;
    size: string;
    engraving: string;
    unitPrice: number;
  }) => {
    const cartKey = `${config.ring.id}-${config.metal}-${config.carat}-${config.size}-${config.engraving}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { ...config, cartKey, quantity: 1 }];
    });
    setModalRing(null);
    setCartOpen(true);
  };

  const handleQuickAdd = (ring: RingProduct) => {
    addToCart({
      ring,
      metal: '950 Platinum',
      carat: ring.defaultCarat,
      size: '6',
      engraving: '',
      unitPrice: ring.basePrice,
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleRemoveKeys = (keys: string[]) => {
    setCartItems((prev) => prev.filter((item) => !keys.includes(item.cartKey)));
  };

  const activeDisplayRing = hoveredRing ?? selectedRing ?? RINGS[0];

  return (
    <div className="relative min-h-screen bg-black text-white">
      {!introLoaded ? (
        <IntroLoader onComplete={() => setIntroLoaded(true)} />
      ) : null}

      {/* Creation Video + Audio -> Syncs smoothly to 3D Scroll Ring on end */}
      <IntroVideoStage
        active={introLoaded && !introVideoDone}
        onVideoEnded={() => setIntroVideoDone(true)}
      />

      {/* Starts main-page ambient music right after the intro video completes */}
      <AmbientAudioToggle ready={introVideoDone} />

      {/* 3D Stage: Red Ruby Scroll Close-Up -> Hover Preview Video -> Selected Ring Image */}
      <OrnamentShowcaseStage
        introProgress={introProgress}
        hoveredRing={hoveredRing}
        selectedRing={selectedRing}
      />

      <div
        className={`relative z-10 transition-opacity duration-700 ${
          introVideoDone ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <Navbar
          onResetToRuby={handleResetToRuby}
          onConfigureActive={() => setModalRing(activeDisplayRing)}
          cartCount={totalCount}
          onOpenCart={() => setCartOpen(true)}
        />

        <main>
          <HeroSection
            ringsRevealed={ringsRevealed}
            hoveredRing={hoveredRing}
            selectedRing={selectedRing}
            onPreOrder={() => setModalRing(activeDisplayRing)}
          />
          <CollectionSection
            language="en"
            category={activeCategory}
            onCategoryChange={setActiveCategory}
            onConfigureRing={(ring) => {
              setSelectedRing(ring);
              setRingsRevealed(true);
              setModalRing(ring);
            }}
            onQuickAdd={handleQuickAdd}
          />
          <AboutSection
            language="en"
            onPreOrder={() => setModalRing(activeDisplayRing)}
          />
          <PhilosophySection language="en" />
        </main>

        <ContactFooterSection language="en" />
      </div>

      <PreOrderModal
        key={modalRing?.id ?? 'closed'}
        ring={modalRing}
        onClose={() => setModalRing(null)}
        onReserve={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onRemoveKeys={handleRemoveKeys}
      />
    </div>
  );
}
