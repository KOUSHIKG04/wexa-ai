import Image from "next/image";
import Link from "next/link";

export default function BrandLink() {
  return (
    <Link href="/" className="wordmark" aria-label="SafePlate home">
      <Image className="wordmark-icon" src="/icon.svg" alt="" width={32} height={32} unoptimized />
      SafePlate
    </Link>
  );
}
