import seed from '@lib/seed/cabcon.json' with { type: 'json' };

export const getAllAsync = async (): Promise<Cabcon[]> => {
    return seed;
};
