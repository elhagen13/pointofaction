"use client";

import { useRef, useEffect } from "react";
import styles from "./services.module.css";
import Link from "next/link";
import services from "./services";

const ServiceItem = ({ service, index }) => {
  const isEven = index % 2 === 0;
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // The browser may block playback or the video may not be ready yet.
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <div className={styles.backgroundBlock}>
      {isEven ? (
        <>
          <video
            ref={videoRef}
            src={service.video}
            className={styles.photoLeft}
            poster={service.thumbnail}
            width={500}
            height={300}
            muted
            loop
            playsInline
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>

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

          <video
            ref={videoRef}
            src={service.video}
            className={styles.photoRight}
            poster={service.thumbnail}
            width={500}
            height={300}
            muted
            loop
            playsInline
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </>
      )}
    </div>
  );
};

export default function Services() {
  useEffect(() => {
    fetch("/api/tracker", {
      method: "POST",
      body: JSON.stringify({
        page: "services",
      }),
    });
  }, []);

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