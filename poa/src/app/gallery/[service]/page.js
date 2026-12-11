'use client'
import { use } from 'react'; 
import GalleryCarousel from '../../components/galleryCarousel'
import Carousel from '../../components/carousels/Carousel'
import styles from "../gallery.module.css"
import Link from 'next/link';
import {useState, useEffect} from 'react'

export default function TargetPage({ params }) {
  const [images, setImages] = useState([])
  const { service } = use(params); 
  const serviceRefined = service.replace("_", " ");
  let subCategories = [];
  
  useEffect(() => {
    fetch('/api/tracker', {
      method: "POST",
      body: JSON.stringify({
          page:`gallery_${service}`
      })
    })
  }, [])
  
  useEffect(() => {
    const getImages = async () => {
      const response = await fetch("/api/galleryImages", {
        method: "GET",
      });

      const result = await response.json();

      setImages(result.data)
    }
    getImages()
     
  }, [])

  const filteredImages = images?.map((company) => company.items).flat().filter(image => image.type === serviceRefined);
  if(serviceRefined == "Patches"){
    subCategories = ["Leather", "PVC", "Woven", "Embroidered", "Printed", "Hybrid"]
  }

  return (
    <div className={styles.galleryPage}>
      <div className={styles.breadcrumbs}>
        <Link href="/gallery">
            <div className={styles.breadcrumb}>Gallery</div>
        </Link>
        &gt;
        <div>
        {serviceRefined.split(/(?=[A-Z])/).join(" ")} Gallery
        </div>
      </div>
      <h1 className={styles.title}>{serviceRefined.split(/(?=[A-Z])/).join(" ")} Gallery</h1>
      <div className={styles.galleryReferences}>
        {subCategories.map((service, index) => (
          <Link href={`/gallery/${serviceRefined}/${service}`} key={index} className={styles.link}>
            {service}
            <div className={styles.arrow}>→</div>
          </Link>
        ))}
      </div>
      <Carousel images={filteredImages}/>
      <div className={styles.serviceGrid}>
        {filteredImages?.map((image, index) => (
          <div key={index}>
          <div className={styles.gridImageParent}>
            <img src={image.image} className={styles.gridImage}/>
          </div>
          {image.company}
          </div>
        ))}

      </div>

    </div>
  );
}