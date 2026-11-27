import ui from "./ui.module.css";
import styles from "./skeletons.module.css";

export function GridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className={ui.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className={styles.card} key={index}><div className={styles.image} /><div className={styles.line} /><div className={`${styles.line} ${styles.short}`} /></div>
      ))}
    </div>
  );
}

export function MetricsSkeleton() {
  return <div className={styles.metrics} aria-label="Carregando métricas"><span /><span /><span /></div>;
}

export function PageSkeleton({ variant = "cards" }: { variant?: "cards" | "detail" | "home" }) {
  return (
    <div className={`${ui.container} ${styles.page}`} role="status">
      <span className="sr-only">Carregando conteúdo</span>
      <div className={`${styles.hero} ${variant === "detail" ? styles.detail : ""}`} aria-hidden="true" />
      {variant !== "detail" && <div className={styles.toolbar} aria-hidden="true" />}
      <GridSkeleton count={variant === "cards" ? 6 : 3} />
    </div>
  );
}
