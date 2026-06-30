const DESTINATION_IMAGES = {
  goa: 'photo-1512343879784-a960bf40e7f2',
  manali: 'photo-1558618666-fcd25c85cd64',
  jaipur: 'photo-1477587458883-47145ed94245',
  kerala: 'photo-1602216056096-3b40cc0c9944',
  varanasi: 'photo-1561361513-2d000a50f0dc',
  ladakh: 'photo-1506905925346-21bda4d32df4',
  mumbai: 'photo-1595658658481-d53d3f999875',
  delhi: 'photo-1587474260584-136574528ed5',
  agra: 'photo-1564507592333-c60657eea523',
  rishikesh: 'photo-1506905925346-21bda4d32df4',
  udaipur: 'photo-1568454537842-d933259bb258',
  shimla: 'photo-1558618666-fcd25c85cd64',
  darjeeling: 'photo-1544735716-392fe2489ffa',
  andaman: 'photo-1559827291-72ee739d0d9a',
  paris: 'photo-1502602305122-823d9c5b0d7e',
  tokyo: 'photo-1540959733332-eab4deabeeaf',
  bali: 'photo-1537996194471-e657df975ab4',
  dubai: 'photo-1512453979798-5ea266f8880c',
  singapore: 'photo-1508964942454-1a56651d54ac',
  bangkok: 'photo-1508009603885-50cf7c579365',
  london: 'photo-1513635269975-59663e0ac1ad',
  new_york: 'photo-1496442226666-8d4d0e62e6e9',
};

const FALLBACK_IMAGES = [
  'photo-1469854523086-cc02fe5d8800',
  'photo-1476514525535-07fb3b4ae5f1',
  'photo-1500530855697-b586d89ba3ee',
];

export function getDestinationImageUrl(destination = '', width = 800, height = 500) {
  const key = destination.toLowerCase().replace(/\s+/g, '_').split(',')[0].trim();
  const photoId = DESTINATION_IMAGES[key]
    || FALLBACK_IMAGES[Math.abs(hashStr(destination)) % FALLBACK_IMAGES.length];
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&h=${height}&q=80`;
}

export function getDayThemeImageUrl(theme = '', destination = '', width = 600, height = 200) {
  const keywords = encodeURIComponent(`${destination} ${theme} travel`);
  return `https://source.unsplash.com/featured/${width}x${height}/?${keywords}`;
}

function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return h;
}
