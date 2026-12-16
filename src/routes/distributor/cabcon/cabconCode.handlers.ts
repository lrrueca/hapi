import seed from '@lib/seed/cabcon.flat.json' with { type: 'json' };

export const getAllAsync = async (): Promise<Cabcon[]> => {
    return seed.cabcons;
};
