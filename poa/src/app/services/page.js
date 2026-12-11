"use client";

import { useRef } from "react";
import styles from "./services.module.css";
import Link from "next/link";
import services from "./services";

const ServiceItem = ({ service, index }) => {
  const isEven = index % 2 === 0;
  const videoRef = useRef(null);

  const handleMouseEnter = () => {
    videoRef.current?.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const video = (
    <video
      ref={videoRef}
      src={service.video}
      className={isEven ? styles.photoLeft : styles.photoRight}
      poster={service.thumbnail}
      width={500}
      height={300}
      muted
      loop
      playsInline
      preload="metadata"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      Your browser does not support the video tag.
    </video>
  );

  return (
    <div className={styles.backgroundBlock}>
      {isEven ? (
        <>
          {video}
          <Link
            href={service.link}
            className={`${styles.textBlock} ${styles.textBlockRight}`}
          >
            <h2 className={styles.serviceText}>{service.name}</h2>
            <div className={styles.learnMore}>LEARN MORE</div>
          </Link>
        </>
      ) : (
        <>
          <Link
            href={service.link}
            className={`${styles.textBlock} ${styles.textBlockLeft}`}
          >
            <h2 className={styles.serviceText}>{service.name}</h2>
            <div className={styles.learnMore}>LEARN MORE</div>
          </Link>
          {video}
        </>
      )}
    </div>
  );
};

export default function Services() {
  const servicesArray = Object.values(services);

  return (
    <div>
      {servicesArray.map((service, index) => (
        <ServiceItem
          key={service.id || service.name || index}
          service={service}
          index={index}
        />
      ))}
    </div>
  );
}