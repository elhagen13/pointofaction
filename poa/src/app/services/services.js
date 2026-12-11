const services = {
  embroidery: {
    name: "Embroidery",
    thumbnail: "/services/embroidery_thumbnail.jpeg",
    link: "/services/embroidery",
    image: "/services/embroidery.png",
    video: "/services/embroidery.mp4",
    description:
      "Embroidery uses threads to create a rich, textured design on a garment. The image or drawing is sewn directly onto the shirt, jacket, cap, sweatshirt, or fabric item. An embroidered design can include lettering, logos, and even complex artwork. ",
    capabilities: [
      "Shirts",
      "Jackets",
      "Caps",
      "Sweatshirts",
      "Any Fabric Item",
    ],
  },
  vinyl: {
    name: "Vinyl Printing & Cutting",
    thumbnail: "/services/vinyl_thumbnail.jpeg",
    link: "services/vinyl",
    image: "/services/vinyl.png",
    video: "/services/vinyl.mp4",
    description:
      "Affordable and High Impact: Use vinyl graphics and lettering to display store hours, tenant identification, additional information, or create a custom message for your vehicle or boat. Made from durable, adhesive backed PVC material, they’re available in a nearly unlimited number of colors and fonts. Excellent for most applications like vehicle graphics, banners, window graphics and exterior signs. Available in a variety of finishes, life expectancies and durability, vinyl can fit nearly any project need. ",
    capabilities: [
      "Vehicle Graphics",
      "Banners",
      "Window Graphics",
      "Exterior Signs",
    ],
  },
  patches: {
    name: "Patches",
    thumbnail: "/services/patch_thumbnail.jpeg",
    link: "services/patches",
    image: "/services/patches.png",
    video: "/services/patches.mp4",
    description:
      "Patches are a versatile way to add custom designs, logos, and artwork to garments and accessories. Available in both embroidered and PVC styles, patches can feature intricate stitched details or durable, flexible rubber-like designs. They can be customized in a variety of shapes, sizes, and colors to create a unique look for jackets, hats, bags, and other fabric items.",
    capabilities: [
      "Hats",
      "Jackets",
      "Team Uniforms",
      "Textiles",
    ],
    moreInfo: {
        subTypes: [
           {
            name: "Leather Patches",
            image: "/services/patches/leather.png",
            description: "Leather patches offer a classic, premium look with a durable finish. Designs can be embossed, debossed, engraved, or printed onto the leather for a clean, textured appearance."
           },
           {
            name: "PVC Patches",
            image: "/services/patches/pvc.jpg",
            description: "PVC patches are made from flexible, durable rubber-like material. They allow for raised 3D details, vibrant colors, and intricate designs that stand out."
           },
           {
            name: "Woven Patches",
            image: "/services/patches/woven.jpg",
            description: "Woven patches use fine threads woven together to create detailed designs with a smooth, lightweight finish. They're ideal for small text, intricate logos, and sharp details."
           },
           {
            name: "Embroidered Patches",
            image: "/services/patches/embroidered.jpg",
            description: "Embroidered patches use colored threads stitched onto a fabric backing to create a raised, textured design. They provide a classic appearance with depth and dimension."
           },
           {
            name: "Printed Patches",
            image: "/services/patches/printed.jpg",
            description: "Printed patches use ink to transfer designs directly onto fabric, allowing for detailed artwork, gradients, photographs, and a wide range of colors."
           },
           {
            name: "Hybrid Patches",
            image: "/services/patches/hybrid.png",
            description: "Hybrid patches combine multiple techniques and materials to create unique designs. By mixing embroidery, printing, PVC, or other finishes, they offer added texture, dimension, and visual detail."
           }


        ]
    }
  },
  laser: {
    name: "Laser Etching",
    thumbnail: "/services/laser_thumbnail.jpeg",
    link: "services/laser",
    image: "/services/laser.png",
    video: "/services/laser.mp4",
    description:
      "Direct material laser marking (laser engraving, etching, engraving, annealing etc., ) is a fast and effective way to permanently mark parts and materials. A laser beam interacts with the material to create lines, numbers, a logo or any desired mark for easy tracking, control and tracing. From jewelry, surgical parts and industrial parts, to dog tags, awards and guns, our laser marking systems are used in a number of industries. ",
    capabilities: [
      "Jewelry",
      "Drinkware",
      "Industrial Parts",
      "Dog Tags",
      "Awards",
      "Any Metal Item",
    ],
  },
  film: {
    name: "Direct to Film",
    thumbnail: "/services/film_thumbnail.jpeg",
    link: "services/film",
    image: "/services/film.png",
    video: "/services/film.mp4",
    description:
      "Direct to film is a modern printing technique where your artwork is digitally processed and then transferred onto a film or screen, which is used via heat to apply the design to the product. Unlike traditional screen printing, this method skips several manual steps, allowing for faster production without sacrificing quality. Direct to film is ideal for detailed designs and smaller runs, as it reduces setup time and costs. Our artwork team will evaluate your design to determine if this method is the best fit for your project",
    capabilities: ["Shirts", "Jackets", "Team Uniforms", "Signage", "Textiles"],
  },
  digitizing: {
    name: "Art Vectorizing & Digitizing",
    thumbnail: "/services/digitizing_thumbnail.jpeg",
    link: "services/digitizing",
    video: "/services/digitizing.mp4",
    image: "/services/art_digitizing.jpeg",
    description:
      "Art vectorizing and digitizing takes your designs and creates it into a vector digital image. This allows for your image to be embroidered, engraved or printed onto the apparel or object of your choice.",
    capabilities: ["Any image file", "Adobe Illustrator", "Adobe Photoshop"],
  },
};

export default services;
