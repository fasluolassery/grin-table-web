/** Set MOTION_SAMPLER=1 to open the sampler; anywhere else, its address does not exist. */
export const samplerOn = () => process.env.MOTION_SAMPLER === '1'
