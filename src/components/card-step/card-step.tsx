import Image from "next/image";

interface CardStepProps {
  iconSrc: string;
  title: string;
}

export function CardStep({ iconSrc, title }: CardStepProps) {
  return (
    <div className="flex flex-col gap-4 justify-center items-center">
      <div>
        <Image src={iconSrc} alt={title} width={64} height={64} />
      </div>
      <p className="font-bold uppercase">{title}</p>
    </div>
  );
}
