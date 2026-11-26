import Link from "next/link";
export default function NotFound() {
  return (
    <main className="not-found">
      <h1>Сторінку не знайдено</h1>
      <p>Поверніться до тестів і продовжуйте навчання.</p>
      <Link className="button primary" href="/">
        До всіх тестів
      </Link>
    </main>
  );
}
