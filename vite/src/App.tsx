import { useState, useEffect, useRef } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL, fetchFile } from "@ffmpeg/util";

function App() {
	const [loaded, setLoaded] = useState(false);
	const [setup, setSetup] = useState(false);
	const ffmpegRef = useRef(new FFmpeg());
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const messageRef = useRef<HTMLParagraphElement | null>(null);


	const load = async () => {
		// const baseURL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core-mt@0.12.10/dist/esm";
		const baseURL = "/ffmpeg/";
		const ffmpeg = ffmpegRef.current;
		ffmpeg.on("log", ({ message }) => {
			if (messageRef.current) messageRef.current.innerHTML = message;
		});
		// toBlobURL is used to bypass CORS issue, urls with the same
		// domain can be used directly.
		await ffmpeg.load({
			coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
			wasmURL: await toBlobURL(
				`${baseURL}/ffmpeg-core.wasm`,
				"application/wasm"
			),
			workerURL: await toBlobURL(
				`${baseURL}/ffmpeg-core.worker.js`,
				"text/javascript"
			),
		});
		setLoaded(true);
		console.log(loaded);
	};

	const transcode = async () => {
		const videoURL = "test.mov";
		const ffmpeg = ffmpegRef.current;
		await ffmpeg.writeFile("test.mov", await fetchFile(videoURL));
		console.log("fetched");
		const fileData = await ffmpeg.readFile("test.mov");
		console.log("read file");
		const data = new Uint8Array(fileData as ArrayBuffer);
		console.log("read file as array");
		if (videoRef.current) {
			videoRef.current.src = URL.createObjectURL(
				new Blob([data.buffer], { type: "video/mov" })
			);
		}
		console.log("starting to get frames");
		const _ = await ffmpeg.exec(["-i", "test.mov", "-vf", "fps=24", "frame_%04d.png"]);
		console.log("done!");
		setSetup(true);

	};

	useEffect(() => {
		const effect = async () => {
			await load();
			await transcode();
		};
		effect();
	});
	
	return setup ? (
		<>
		<video ref={videoRef} controls></video>
		<br />
		<p ref={messageRef}></p>
		</>
	) : (
	<div> loading n that </div>
	);
}

export default App;
