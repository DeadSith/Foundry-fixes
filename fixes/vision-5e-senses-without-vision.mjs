/**
 * Vision 5e deletes the detection modes and sight range of a token whose vision is off. midi-qol still checks what such
 * a token can see on attack rolls, finds only plain sight, and gives a creature with darkvision, blindsight, truesight,
 * etc. "Defender not detected" in the dark. This keeps the senses prepared while vision itself stays off, so the token
 * is still not a vision source on the map.
 * Seen with Vision 5e 3.2.3 and midi-qol 14.7.5.
 *
 * midi-qol's "Force vision when checking" (Rules tab) must be on for checks other than attack rolls, and for hiding.
 */

/** The actor.detectionModes each token was last prepared from. Vision 5e makes a new object on every preparation. */
const preparedFrom = new WeakMap();

/** Run a token preparation step as if the token had vision. */
function asSighted(token, prepare) {
  // Leave a token alone until its actor is built: Foundry prepares it again right after
  if ( token.sight.enabled || token.isLazyDelta ) return prepare();
  token.sight.enabled = true;
  try {
    return prepare();
  } finally {
    token.sight.enabled = false;
  }
}

/** Vision 5e doesn't update tokens without vision when their actor's senses change, so do it when they are read. */
function refreshSenses(token) {
  if ( token.sight.enabled ) return;
  const modes = token.actor?.detectionModes; // Builds the actor if needed
  if ( modes && (preparedFrom.get(token) !== modes) ) token.reset();
}

Hooks.once("setup", () => {
  if ( !game.modules.get("vision-5e")?.active || !game.modules.get("midi-qol")?.active ) return;

  libWrapper.register("foundry-fixes", "CONFIG.Token.documentClass.prototype._prepareDetectionModes", function(wrapped) {
    const result = asSighted(this, wrapped);
    if ( !this.sight.enabled && !this.isLazyDelta ) preparedFrom.set(this, this.actor?.detectionModes);
    return result;
  }, "WRAPPER");

  libWrapper.register("foundry-fixes", "CONFIG.Token.documentClass.prototype._prepareSight", function(wrapped) {
    return asSighted(this, wrapped);
  }, "WRAPPER");

  // midi-qol reads this first in every check
  libWrapper.register("foundry-fixes", "CONFIG.Token.objectClass.prototype.detectionModes", function(wrapped) {
    refreshSenses(this.document);
    return wrapped();
  }, "WRAPPER");
});
