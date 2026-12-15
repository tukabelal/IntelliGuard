import { useMutation } from "@tanstack/react-query";

import { detectFace } from "../api/detection";

// A face upload is a write: it goes to the API, and the answer is the result
// the popup shows. useMutation gives the screen its loading state for free.
export function useDetectFace() {
  return useMutation({
    mutationFn: (file) => detectFace(file),
  });
}
