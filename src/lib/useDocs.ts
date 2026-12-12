import { useEffect, useState } from "react";
import type { MangoQuerySelector } from "rxdb";
import { collection as getCollection, type CollectionName, type DocTypes } from "@/lib/db";

type DocOf<C extends CollectionName> = DocTypes[C];

/** Live, oldest-first plain documents of a collection; undefined until the first result. */
export function useDocs<C extends CollectionName>(
  collection: C,
  selector: MangoQuerySelector<DocOf<C>> = {},
) {
  const [docs, setDocs] = useState<DocOf<C>[]>();
  const key = JSON.stringify(selector);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    void getCollection(collection).then((docs) => {
      if (cancelled) return;
      const query = docs.find({ selector: JSON.parse(key) });
      const subscription = query.$.subscribe((results) => {
        const plain = results.map((doc) => doc.toJSON() as DocOf<C>);
        setDocs(plain.sort((a, b) => a.createdAt - b.createdAt));
      });
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [collection, key]);

  return docs;
}
