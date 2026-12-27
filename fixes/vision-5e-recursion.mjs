/**
 * An unlinked token's actor is built when token.actor is first read. If that actor is dead, unconscious, etc., Foundry
 * calls token._onApplyStatusEffect during the build. Vision 5e then reads token.actor again, which starts another build,
 * and so on until the stack overflows. This delays the reaction until the actor exists.
 * https://github.com/dev7355608/vision-5e/issues/196
 */
Hooks.once("setup", () => {
  if ( !game.modules.get("vision-5e")?.active ) return;
  libWrapper.register("foundry-fixes", "CONFIG.Token.objectClass.prototype._onApplyStatusEffect",
    function(wrapped, statusId, active) {
      if ( !this.document.isLazyDelta ) return wrapped(statusId, active);
      queueMicrotask(() => {
        // Still lazy means the build failed: do nothing rather than retry forever
        if ( this.destroyed || this.document.isLazyDelta ) return;
        this._onApplyStatusEffect(statusId, active);
      });
    }, "MIXED");
});
