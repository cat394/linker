<script lang="ts">
	import { link } from '$lib/link';
</script>

<h1>リンコレへようこそ！</h1>
<dl>
	<dt>リンコレとは何ですか？</dt>
	<dd>リンコレは、自分の好きなウェブサイトを紹介したり、共有するためのアプリケーションです！</dd>
	<dt>とりあえず何をしたらいいですか？</dt>
	<dd>
		まずは、下記のリンクから公開されているものをご覧になって、『私もこれを作ってみたい！』という気になればアカウントを作成してみてください！
	</dd>
	<dt>ブックマークとは何が違いますか？</dt>
	<dd>
		ブックマークは個人での利用にとどまりますが、リンコレは他人に、あなたの好みのコンテンツへのリンクを紹介するものだと思ってください！
	</dd>
</dl>
<ul class="list">
	<li><a href={link('link_cards')}>公開されているリンクカードを見る</a></li>
	<li><a href={link('link_lists')}>公開されているリンクリストを見る</a></li>
</ul>

<style>
	h1 {
		text-align: center;
		margin-block-start: 2rem;
	}
</style>
