import ui from "./ui.module.css";
import styles from "./page-intro.module.css";

type PageIntroProps = {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
};

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className={styles.intro}>
      <div className={ui.container}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
