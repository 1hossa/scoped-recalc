export function shouldApplyResponse(responseId: number, latestId: number): boolean {
  return responseId === latestId;
}
