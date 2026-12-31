import 'dotenv/config';

export const demoMode = process.env.DEMO_MODE?.trim().toLowerCase() === 'true';

type Combination = {
  id: string;
  productName: string;
  aspectRatio: '9:16' | '16:9';
  productUrl: string;
  modelUrl: string;
  productHash: string;
  modelHash: string;
  generatedImage: string;
  generatedVideo: string;
};

// Hash the original download bytes. Keep generatedImage unique per ratio for video lookup.
export const combinations: Combination[] = [
  {
    id: 'marshall',
    productName: 'Marshall Speaker',
    aspectRatio: '9:16',
    productUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771848129/e5tzk6vowfkitiixl2qj.jpg',
    productHash: '5b9e327bf28aed5b896176b18cbdf8c52885eb1e921afc316774b72bff93dcf9',
    modelUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771848129/sicwiquwt9zhwccy0b8i.jpg',
    modelHash: '3a5cb2dbcd9c6cb2ef7fe6a31b6a1c0baaf1268afde3b11b3fb789c492836c87',
    generatedImage: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771848149/u57xfiovxaw1pzhggth9.png',
    generatedVideo: 'https://res.cloudinary.com/dwuaanqvy/video/upload/v1786423436/q5llhqcew5mnbao02raq.mp4',
  },
  {
    id: 'headphones',
    productName: 'Simple Head Phones',
    aspectRatio: '16:9',
    productUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771849938/bmpggibirtp7dbovebft.jpg',
    productHash: 'a8a93a274135ff7e055710d4a8c98b808ce1191a8681eaad30301150bfa196db',
    modelUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771849939/cq6gamnvqhov1cftqpp6.png',
    modelHash: '2fa64e0ea48560ebdbb62483ac91673fa93e40a48b79e1989fb6aca76b96ab11',
    generatedImage: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771849957/nfjm4tk6baktvvo5nnds.png',
    generatedVideo: 'https://res.cloudinary.com/dwuaanqvy/video/upload/v1771850046/fth8wfsjenlw7omic7cc.mp4',
  },
  {
    id: 'shoes',
    productName: 'Shoes',
    aspectRatio: '9:16',
    productUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771984038/nktrfmxsttnfeerg9der.jpg',
    productHash: '9603ff6bcac3eef74ed432de25c7f554ca018ab2b040ee20b6b4ef47e7e14107',
    modelUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771984038/iwc2xbqpt2rbyi7zitu9.png',
    modelHash: '2fa64e0ea48560ebdbb62483ac91673fa93e40a48b79e1989fb6aca76b96ab11',
    generatedImage: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1771984050/jga1ftmsoe27idafw9xr.png',
    generatedVideo: 'https://res.cloudinary.com/dwuaanqvy/video/upload/v1771984133/czadwsikiawxikofdaeq.mp4',
  },
  {
    id: 't-shirt',
    productName: 'Plain Short Sleeve T Shirt',
    aspectRatio: '16:9',
    productUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1773305703/k4ehy5pbx6vjihegkzdw.jpg',
    productHash: '0ddd711994e818bf8cfce5248656ddcc1a80bc96fb9ad401f7dc9ee144f62675',
    modelUrl: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1773305703/vsavzrprntmlbhj8bbmt.jpg',
    modelHash: '593b02013bcd882af0c2444796e6bb24d1f7810b352026ed33a3fccabae65827',
    generatedImage: 'https://res.cloudinary.com/dwuaanqvy/image/upload/v1773305713/zpmvbldrthb710wjasda.png',
    generatedVideo: 'https://res.cloudinary.com/dwuaanqvy/video/upload/v1773305866/c2d3m4l3en1msnaebmi1.mp4',
  },
];
