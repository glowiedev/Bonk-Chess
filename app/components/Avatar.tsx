"use client";

import { generateIdenteapot } from "@teapotlabs/identeapots";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function Avatar({
  address = "Waiting",
  handle,
  className,
}: {
  address?: string;
  handle?: string;
  className?: string;
}) {
  if (handle && handle.length === 0) handle = undefined;
  const [avatar, setAvatar] = useState(
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAADICAMAAACahl6sAAAAMFBMVEW+vbnn5uXi4eDi4d/g393d3Nra2dfY19XW1NLT0s/Qz8zNzMnLysfIx8TFxcHDwr9B36WzAAACrUlEQVR42u3dQbKjMAwEUDXGGDDG97/tzE6rqfkx5NNN6d2gS5YlSCqxEEIIIYQQQgghhBDCi/Wz/dVNWNuXCW7O6yGYZ89wLpVmQlrGv6XSTUNN+I/SZaqhH2XFz6RqzPqMH1uN15nwgdRpc8CpJvEc+kk6nHKSnjBgNjoZQ1Yjs2HQrt0gburGZMawbEQqLmjGI+GCLF4Q18gKol+SBiddkgUXLdozxE10ra493jMuy0QnS/9sHbjBYc8ruMGqvS+6WbxFHM1Y1x/uO5z0JFnhpLs9w0mvWxNukexpuIn47eu6Pet8S5CGm7S3BDm0n6pcjSARJIJEkAjyRJAjJjvZrtVi+yUL8pYHq0n7/ZzL2p/yuOUtr4M2e1rVvn1dF799nfhrLZdxg2LP27V3X9fEW8SJj0O3ap8s18RPlpu07yy3EYx1iuE+G4tNu9VdJygIQUlO49HFryy3i88QN2PQbk55vCdjUy4dLPl+34zPLn6wXBqe6fL9XoxT1u5018QL4q4tWbK742y0uviV5SbtVndlaBiKT/fFiB0Da5Z8t9e3BGnGLIJEkO8439LsdWD3lX9InLrF9kuRw83dKC34VKoSfS75O1stY1Dp4jFcacZhT7goV7KralyqnepMiZ6wLcHJlqUt+IJy2u/aZnzJXNWL4UojuKZUuqVl/JLl+GKKDbd74Gdoj4wBdCN/wzNSJYhBF6UmON0oPeNxc7fLdlDY7aICEsWu6DNopG7DegKR1LVzuGSDMsjkG6ag8N3VQegc/rql/uGqoNQGO12/JCecdEkKSK32mQRSk/jJcufY8q4+FBfQKuPTUHl1BDHxXnd94KvI8iPxALE6cPvK378biG0RRDhIAbESQSJIBIkgESSCRJAIEkEogqwTsTX+Yj2EEEIIIYRA5Q9pVEMSaxoDRQAAAABJRU5ErkJggg=="
  );
  useEffect(() => {
    if (handle && handle.length > 0) {
      setAvatar("https://unavatar.io/x/" + handle + "?ttl=1h");
    } else if (address) {
      generateIdenteapot(address, "bonkchess").then(setAvatar);
    }
  }, [address, handle]);
  return (
    <Image
      loading="lazy"
      className={className}
      src={avatar}
      alt={`${address} Avatar`}
      width={400}
      height={400}
      unoptimized
    />
  );
}
