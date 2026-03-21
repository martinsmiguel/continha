/**
 * Transaction Edit Page Load
 * 
 * Preloads transaction data.
 */

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
  return {
    transactionId: parseInt(params.id)
  };
};
