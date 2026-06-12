/* Palco estático do hero: foto + véu. Visível enquanto o 3D carrega,
   e permanentemente quando não há WebGL ou o usuário prefere menos movimento. */
const PHOTO =
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1600&q=70&auto=format&fit=crop";

export default function HeroFallback() {
  return (
    <div aria-hidden className="absolute inset-0">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${PHOTO})` }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,8,7,0.55) 0%, rgba(10,8,7,0.72) 55%, #0A0807 100%)",
        }}
      />
    </div>
  );
}
