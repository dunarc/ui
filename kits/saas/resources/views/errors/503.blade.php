@extends('errors::page')

@section('title', 'Down for maintenance')
@section('code', '503 · Planned maintenance')
@section('heading', config('app.name').' is getting an upgrade')
@section('message', 'Nothing is lost, and everything will be where you left it. Please come back in a few minutes.')
@section('action', 'Look again')
