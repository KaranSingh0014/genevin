type LookScene = "discover" | "publish" | "ask" | "talk"

export function HowLookScene({ scene }: { scene: LookScene }) {
  return (
    <span className="gv-look" data-scene={scene} aria-hidden="true">
      <span className="gv-look-glow" />
      <span className="gv-look-world">
        <span className="gv-look-floor" />
        {scene === "discover" ? <DiscoverBits /> : null}
        {scene === "publish" ? <PublishBits /> : null}
        {scene === "ask" ? <AskBits /> : null}
        {scene === "talk" ? <TalkBits /> : null}
      </span>
    </span>
  )
}

function DiscoverBits() {
  return (
    <>
      <span className="gv-pane a">
        <i />
        <i />
        <i />
      </span>
      <span className="gv-pane b">
        <i />
        <i />
      </span>
      <span className="gv-pane c">
        <i />
        <i />
        <i />
      </span>
      <span className="gv-ringlet" />
    </>
  )
}

function PublishBits() {
  return (
    <>
      <span className="gv-slot">
        <em>Draft</em>
      </span>
      <span className="gv-sheet">
        <i />
        <i />
        <i />
      </span>
      <span className="gv-lock shut" />
    </>
  )
}

function AskBits() {
  return (
    <>
      <span className="gv-gate">
        <em>Wait</em>
      </span>
      <span className="gv-note first">
        <i />
        <i />
      </span>
      <span className="gv-note second">
        <i />
      </span>
    </>
  )
}

function TalkBits() {
  return (
    <>
      <span className="gv-pane left">
        <i />
        <i />
      </span>
      <span className="gv-pane right">
        <i />
        <i />
      </span>
      <span className="gv-lock openable" />
      <span className="gv-thread" />
    </>
  )
}

export function CampaignThread() {
  return (
    <span className="gv-thread-stage" aria-hidden="true">
      <span className="gv-thread-glow" />
      <span className="gv-thread-world">
        <span className="gv-thread-floor" />
        <span className="gv-thread-pane left">
          <i />
          <i />
          <i />
        </span>
        <span className="gv-thread-pane right">
          <i />
          <i />
        </span>
        <span className="gv-thread-lock" />
        <span className="gv-thread-line" />
        <span className="gv-thread-orb" />
      </span>
    </span>
  )
}
