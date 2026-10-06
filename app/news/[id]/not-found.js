import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="text-4xl font-bold mb-4">Article Not Found</h2>
      <p className="text-xl text-gray-600 mb-8">
        Sorry, we couldn&apos;t find the article you&apos;re looking for.
      </p>
      <Link 
        href="/news"
        className="btn-primary"
      >
        Back to News
      </Link>
    </div>
  );
}
