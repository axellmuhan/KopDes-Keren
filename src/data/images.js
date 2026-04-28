// Kenapa dipisah? Karena require() gambar lokal di React Native harus berupa literal string statis — tidak bisa dinamis.

const images = {
  'kopi-gayo':         require('../../assets/images/kopi-gayo.jpg'),
  'madu-hutan':        require('../../assets/images/madu-hutan.jpg'),
  'tenun-flores':      require('../../assets/images/tenun-flores.jpg'),
  'tempe-lokal':       require('../../assets/images/tempe-lokal.jpg'),
  'lada-bangka':       require('../../assets/images/lada-bangka.jpg'),
  'anyaman-bambu':     require('../../assets/images/anyaman-bambu.jpg'),
  'jahe-merah':        require('../../assets/images/jahe-merah.jpg'),
  'gula-aren':         require('../../assets/images/gula-aren.jpg'),
  'keripik-singkong':  require('../../assets/images/keripik-singkong.jpg'),
  'batik-solo':        require('../../assets/images/batik-solo.png'),
};

export default images;