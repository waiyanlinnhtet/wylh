import Image from "next/image";

function PostOption() {
  return (
    <div>
      <Image
        src={"/grip.svg"}
        alt="option"
        width={20}
        height={20}
        className="brightness-0 dark:invert"
      />
    </div>
  );
}

export default PostOption;
