import styles from "./admin.module.css";

export default function AdminLoading() {
  return <div className={styles.loadingPage} aria-label="Carregando"><span className="spinner" /><p>Atualizando informações…</p></div>;
}
