# Meural / Aura / Nixplay

Connected photo frames: control your Meural frames from Gladys.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Meural / Aura / Nixplay** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab, enter the e-mail and password of your Meural account, and save. The **Test the connection** button checks them and counts your frames. The refresh interval (60 s to 1 h, 5 min by default) sets how often the cloud is read.

Only **Meural** frames are supported for now. Aura and Nixplay frames are not supported yet. The integration uses the cloud: it needs an Internet connection and sends your credentials only to the Meural service. Every country is supported.

## Usage

Each frame of your account becomes a device with one **Display** switch (on = awake, off = sleeping). Open the Discovery tab to add them.

## Scenes and dashboards

- **Trigger** _Frame display changed_: fires when a frame wakes up or goes to sleep. Filter by frame and by new state; `state` and `name` are available as variables.
- **Action** _Wake or sleep a frame_: turns the display on or off. Output: `state`.
- **Action** _Refresh the frames_: reads the cloud now. Outputs: `frames` (found) and `awake`.
- **Widget** _Photo frames_: the state of each frame and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-meural-aura-nixplay/issues).
